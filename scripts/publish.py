"""Release tide. No credentials, automatic commit, force push or Zhihu publication."""
import fcntl, argparse, datetime, hashlib, json, os, re, shlex, shutil, subprocess, sys, tempfile, time, uuid, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)
os.umask(0o077)
PAGES = 'https://jtyjty99999.github.io/tide/'
API = 'https://openapi.zhihu.com/aiworks/v1/'
ID = '121092'
MOBILE = ROOT/'mobile/Play.html'
VERSION = re.search(r'id="releaseNotes" data-version="v([\d.]+)"', Path('index.html').read_text())[1]
OUT = ROOT/'分享/发布记录'/VERSION
OUT.mkdir(parents=True, exist_ok=True)
LOG = OUT/'run.log'


def check(ok, msg):
    if not ok:
        raise RuntimeError(msg)


def run(*args, timeout=180, env=None):
    with LOG.open('ab') as log:
        r = subprocess.run(args, stdout=subprocess.PIPE, stderr=log, timeout=timeout, env=env)
        if r.returncode:
            log.write(r.stdout)
            raise RuntimeError(Path(args[0]).name + ' 执行失败')
    return r.stdout.decode().strip()


def audit(action):
    with LOG.open('a') as f:
        print(datetime.datetime.now(datetime.timezone.utc).isoformat(), action, file=f)


def pages(push=False):
    rev = run('git', 'rev-parse', 'HEAD')
    paths = ['index.html','game.js','expeditions.js','story.js','quests.js','records.js','journal.js','mobile/Play.html']
    proxy_args = []
    if sys.platform == 'darwin':
        proxy = run('scutil','--proxy')
        port = re.search(r'HTTPSPort : (\d+)', proxy)
        if port and 'HTTPSEnable : 1' in proxy and 'HTTPSProxy : 127.0.0.1' in proxy:
            proxy_args = ['--proxy','http://127.0.0.1:'+port[1]]
    check(not run('git', 'status', '--porcelain', '--', *paths), '入口或资源尚未提交')
    if push:
        check(run('git', 'remote', 'get-url', '--push', 'origin') ==
              'https://github.com/jtyjty99999/tide.git', '推送目标已变化')
        check(run('git', 'branch', '--show-current') == 'main', '当前分支不是 main')
        check(not run('git','status','--porcelain','-uno'), '还有未提交的修改')
        git = ['git']
        if proxy_args:
            git += ['-c','http.proxy='+proxy_args[1]]
        os.environ['GIT_TERMINAL_PROMPT'] = '0'
        run(*git, '-c', 'http.version=HTTP/1.1', '-c', 'http.postBuffer=52428800',
            'push', 'origin', 'main')
        print('GitHub', rev[:7], '已推送', flush=True)
    for attempt in range(12 if push else 1):
        for path in paths:
            target = OUT/'download.tmp'
            run('curl', *proxy_args, '-fsSL', '--connect-timeout','15','--max-time','600','-o',target,
                PAGES + path + '?rev=' + rev[:8] + '-' + str(attempt),timeout=615)
            if target.read_bytes() != Path(path).read_bytes():
                break
        else:
            print('Pages v'+VERSION, '已核对电脑与手机文件', PAGES)
            return
        if push:
            time.sleep(8)
    raise RuntimeError('Pages 尚未同步 '+path+'，稍后只运行 pages')


def receipt(name, obj):
    dest=OUT/name
    temp=dest.with_suffix('.partial')
    temp.write_text(json.dumps(obj))
    temp.replace(dest)


def load(path):
    return json.loads(path.read_text())


def cli(path, data=None):
    cmd = [CLI,'http','request','--url',API+path]
    if data is not None:
        body = OUT/('request-'+path.replace('/','-')+'.json')
        # A request file with no receipt means the write outcome is unknown.
        with body.open('x') as f:
            json.dump(data, f)
        audit('POST '+API+path+' '+ID)
        cmd += ['--method','POST','--body-file',body]
    result = json.loads(run(*cmd))
    b = result['body']
    if data is not None:
        receipt('receipt-'+body.name,result)
    check(result['http_status']==200, 'HTTP 请求失败')
    if path=='drafts/'+ID and b.get('status')==40010:
        return None
    check(b.get('code' if path.startswith('deploy/') else 'status')==0,
          str(b.get('msg') or b.get('message') or '知乎请求未成功'))
    return b['data']


def preview(task):
    t = cli('deploy/tasks/'+task)
    check(t['deploy_task_id']==task, '部署回执不匹配')
    status = t['status']['code']
    if status=='success':
        print('知乎预览', t.get('preview_url') or '已完成，暂无链接')
    elif status not in ('init','process','publishing'):
        raise RuntimeError('知乎部署状态 '+status)
    return status


def package(parent):
    web = Path(parent)/'web'
    web.mkdir()
    shutil.copyfile(MOBILE, web/'index.html')
    helper = Z/'zhihu-ai-works-deploy-helper/scripts'
    plan = web/'_tmp/deploy-plan.json'
    def step(name,*args):
        run(sys.executable, helper/(name+'.py'), *args)
    step('inspect_node_project','--root',web,'--output',plan)
    step('validate_deploy_output','--plan-only',plan.parent)
    step('write_deploy_descriptors','--output-root',web,'--plan',plan)
    step('validate_deploy_output',web)
    step('settle_agent','--project-root',web,'--product-code','codex',
         '--product-name','Codex','--product-version','unknown','--platform','desktop')
    step('create_project_archive','--project-root',web,'--plan',plan)
    archive = web/'web.zip'
    with zipfile.ZipFile(archive) as z:
        check(z.read('web/index.html')==MOBILE.read_bytes() and
              all(n=='web/index.html' or n.startswith('web/_tmp/') for n in z.namelist())
              and archive.stat().st_size<=50*1024**2, '源码包校验失败')
    return archive


def upload(archive):
    name = 'zhihu-mediacloud-uploader'
    mc = Z/'mcp-host/node_modules/.bin/mcporter'
    os.environ['UV_CACHE_DIR'] = str(Z/'cache')
    cmd = shlex.join([shutil.which('uv') or 'uv','run','--no-sync','--project',str(Z/name),name])
    opts = ['--stdio',cmd,'--name',name]
    schema = json.loads(run(mc,'list',*opts,'--schema','--json'))
    args = dict(file_path=str(archive),scene_name='project_src',template_name='ai-works-original-upload',
                content_type='application/zip',calculate_md5=True)
    check(any(t['name']=='upload_object' and args.keys()<=t['inputSchema']['properties'].keys()
              for t in schema.get('tools',[])), '上传工具未就绪')
    audit('upload '+ID+' '+str(archive))
    # Only the large OSS upload bypasses the macOS system proxy.
    env = os.environ.copy()
    if sys.platform == 'darwin' and env.get('TIDE_UPLOAD_PROXY') != 'system':
        env['NO_PROXY'] = env['no_proxy'] = '*'
    obj = json.loads(run(mc,'call',*opts,'--tool','upload_object','--args',json.dumps(args),
                         '--timeout','1200000','--output','json',timeout=1230,env=env))
    if obj.get('success') is not True:
        receipt('failed-upload.json',obj)
        raise RuntimeError('知乎上传未成功 '+str(obj.get('error_type','unknown')))
    check(obj['file_hash']==hashlib.md5(archive.read_bytes()).hexdigest(),'文件校验失败')
    receipt('upload.json',obj)
    return obj


def cover(url):
    # Signed image URLs can change between two reads.
    match = re.search(r'/v2-([a-f0-9]{32})', url)
    return match[1] if match else url.split('?')[0]


def check_tools():
    status=json.loads(run('bash',Z/'zhihu/scripts/run.sh','status'))
    check(status['installed'] and status['cli']['compatible'] and status['auth']['configured'],
          '知乎 CLI 需检查安装或登录状态')
    helper=Z/'zhihu-ai-works-deploy-helper'
    version=json.loads(run(sys.executable,helper/'scripts/check_skill_update.py','--skill-dir',helper))
    check(version.get('status') in ('current','local-ahead'), '部署助手版本需核对')
    name='zhihu-mediacloud-uploader'
    path=Path.home()/'.zhihu/openapi-config.json'
    base=os.getenv('ZHIHU_MEDIACLOUD_BASE_URL') or (load(path).get('ZHIHU_MEDIACLOUD_BASE_URL') if path.exists() else None) or 'https://openapi.zhihu.com'
    check(base.startswith('https://'),'媒体云基址无效')
    remote=json.loads(run('curl','-fsS','--max-time','15',base.rstrip('/')+'/openapi/mediacloud_skill/version'))
    check('version: "'+remote[name]['version']+'"' in (Z/name/'SKILL.md').read_text(),'媒体云工具版本需核对')


def prepare_source():
    # A pending POST without a receipt must never be replayed blindly.
    task=OUT/'request-deploy-tasks.json'
    response=OUT/'receipt-request-deploy-tasks.json'
    uploaded=OUT/'upload.json'
    build=OUT/'build.json'
    check(not (OUT/'request-drafts.json').exists(),'已有草稿写入记录，需核对服务端')
    check(task.exists()==response.exists() and (uploaded.exists() or not task.exists()),
          '部署任务回执不完整，暂停重复写入')
    digest=hashlib.sha256(MOBILE.read_bytes()).hexdigest()
    if uploaded.exists():
        check(build.exists(),'缺少构建回执，停止重复上传')
        prior=load(build)
        check((prior['project'],prior['version'],prior['sha256'])==(ID,VERSION,digest),
              '已有另一份上传，请先核对版本')
        obj=load(uploaded)
        archive=Path(prior['archive'])
        check(obj.get('success') is True and archive.resolve().is_relative_to(OUT.resolve())
              and hashlib.md5(archive.read_bytes()).hexdigest()==obj['file_hash'],'原上传包校验失败')
        with zipfile.ZipFile(archive) as z:
            check(hashlib.sha256(z.read('web/index.html')).hexdigest()==digest,'源码与上传回执不匹配')
        if task.exists():
            req=load(task)
            check((req['biz_id'],req['file_key'],req['file_hash'])==(ID,obj['media_key'],obj['file_hash']),
                  '部署请求与上传回执不匹配')
            result=load(response)
            check(result['http_status']==200 and result['body'].get('code')==0,'原请求未成功，不重复部署')
            ids=result['body']['data']
            preview(ids['deploy_task_id'])
            return obj,ids
    else:
        if build.exists():
            check(mode=='retry-transfer','上一次上传无成功回执，请先核对失败原因')
            prior=load(build)
            archive=Path(prior['archive'])
            check((prior['project'],prior['version'],prior['sha256'])==(ID,VERSION,digest)
                  and archive.resolve().is_relative_to(OUT.resolve()),'原始构建已过期')
            with zipfile.ZipFile(archive) as z:
                check(all(n=='web/index.html' or n.startswith('web/_tmp/') for n in z.namelist())
                      and hashlib.sha256(z.read('web/index.html')).hexdigest()==digest,'包内容不匹配')
        else:
            check_tools()
            archive=package(tempfile.mkdtemp(dir=OUT))
        check(cli('source_upload/precheck?project_id='+ID)['allowed'],'知乎预检未通过')
        receipt('build.json',dict(version=VERSION,project=ID,sha256=digest,archive=str(archive)))
        obj=upload(archive)
    return obj,cli('deploy/tasks',dict(request_id=str(uuid.uuid4()),biz_type='project',biz_id=ID,
                                       file_key=obj['media_key'],file_hash=obj['file_hash']))


def zhihu(stage=False):
    lock=(OUT/'zhihu.lock').open('a')
    if stage:
        try:
            fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError:
            raise RuntimeError('同一版本正在部署，未重复上传')
    return sync_zhihu(stage)


def sync_zhihu(stage):
    d = cli('projects/'+ID)
    draft = cli('drafts/'+ID)
    check(str(d['id'])==ID, '知乎项目不匹配')
    src = d['source_project']
    x = src['latest_source_release']
    if draft or not stage or d['project_version']==VERSION:
        print('知乎',d['name'],d['project_version'],x['deploy_status'],
              '草稿 '+draft['project_version'] if draft else '无草稿',flush=True)
    if draft:
        task = (draft.get('source_payload') or {}).get('deploy_task_id')
        if task:
            print('草稿','https://www.zhihu.com/project/edit?projectId='+ID+'&step=1&source=draft')
            print('预览状态',preview(task))
        return
    if not stage and src['active_source_release']:
        print('运行版本任务',src['active_source_release']['deploy_task_id'],d.get('formal_url',''))
    if not stage or d['project_version']==VERSION:
        return
    check(d['name']=='潮间日记' and not d['has_draft'] and not d['activity_selection']
          and x['deploy_status']=='published' and not x['has_login'] and x['has_aigc']
          and x['deploy_task_id']==src['active_source_release']['deploy_task_id'],
          '线上有待审版本或声明已变，请人工核对')
    check(tuple(map(int,VERSION.split('.')))>tuple(map(int,d['project_version'].split('.'))),
          '本地版本号没有提升')
    check(('data-version="v'+VERSION+'"').encode() in MOBILE.read_bytes()
          and not run('git','status','--porcelain','--','mobile/Play.html'), '手机包未同步或未提交')
    obj,ids=prepare_source()
    form = {k:d[k] for k in ('name','project_type','description','tags','work_url','cover_url','project_detail')}
    current = cli('projects/'+ID)
    check(cover(current['cover_url'])==cover(d['cover_url'])
          and all(current[k]==d[k] for k in (*form,'activity_selection','github_info','source_project','project_version') if k!='cover_url')
          and cli('drafts/'+ID) is None,'线上资料有变，保留部署回执，停止写入')
    payload = {k:x[k] for k in ('has_aigc','has_login','test_account','test_password')}
    payload.update(ids,oss_key=obj['media_key'])
    form.update(project_id=ID,project_version=VERSION,github_url=d['github_info']['repository_url'],
                source_payload=payload)
    check(str(cli('drafts',form)['project_id'])==ID,'草稿项目不匹配')
    saved = cli('drafts/'+ID)
    check(all(saved.get(k)==v for k,v in form.items() if k!='cover_url')
          and cover(saved['cover_url'])==cover(form['cover_url']) and not saved['activity_selection'],
          '草稿已保存，请核对读回字段')
    print('草稿 v'+VERSION,'https://www.zhihu.com/project/edit?projectId='+ID+'&step=1&source=draft')
    for _ in range(45):
        if preview(ids['deploy_task_id'])=='success':
            return
        time.sleep(4)
    print('仍在部署，稍后运行 zhihu')


def ship():
    # Independent targets. Never repeat a successful stage to retry the other.
    errors=[]
    for mode in ('push','stage'):
        try:
            print(run(sys.executable,Path(__file__).resolve(),mode,timeout=2400),flush=True)
        except (RuntimeError,subprocess.TimeoutExpired):
            errors.append(mode)
    check(not errors,'请查日志，仅处理失败项 '+','.join(errors))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode',choices=['pages','push','zhihu','stage','pack','ship','retry-transfer'])
    mode=parser.parse_args().mode
    try:
        if mode=='ship':
            ship()
        elif mode in ('pages','push'):
            pages(mode=='push')
        else:
            config=ROOT/'分享/发布环境.json'
            Z=Path(os.getenv('TIDE_ZHIHU_ROOT') or load(config)['zhihu_root'])
            CLI=Z/'cli/current/zhihu-cli'
            os.environ['ZHIHU_CLI_HOME']=str(Z/'cli')
            check(CLI.is_file(),'请配置已验证的知乎工具目录 TIDE_ZHIHU_ROOT')
            if mode=='pack':
                with tempfile.TemporaryDirectory(dir=OUT) as tmp:
                    print('校验通过',package(tmp).stat().st_size,'bytes')
            else:
                zhihu(mode in ('stage','retry-transfer'))
    except Exception as e:
        print('发布检查中止',str(e)[:180],LOG,file=sys.stderr)
        sys.exit(1)
