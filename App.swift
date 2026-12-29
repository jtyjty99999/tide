import Cocoa
import WebKit

@main
final class TideApp: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    var window: NSWindow!
    var web: WKWebView!
    let testing = CommandLine.arguments.contains("--check-game")
    static func main() {
        let app = NSApplication.shared
        let delegate = TideApp()
        app.delegate = delegate
        app.setActivationPolicy(delegate.testing ? .accessory : .regular)
        withExtendedLifetime(delegate) { app.run() }
    }
    func applicationDidFinishLaunching(_ notification: Notification) {
        let menu = NSMenu()
        let appItem = NSMenuItem()
        menu.addItem(appItem)
        let submenu = NSMenu()
        submenu.addItem(withTitle: "隐藏潮间日记", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        submenu.addItem(withTitle: "关闭窗口", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        submenu.addItem(withTitle: "退出潮间日记", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        appItem.submenu = submenu
        NSApp.mainMenu = menu
        let cfg = WKWebViewConfiguration()
        cfg.userContentController.add(self, name: "saveBackup")
        if testing { cfg.websiteDataStore = .nonPersistent() }
        cfg.mediaTypesRequiringUserActionForPlayback = []
        let screen = NSScreen.main?.visibleFrame.size ?? NSSize(width: 1280,height: 820)
        let rect = NSRect(x: 0,y: 0,width: min(1380,screen.width*0.94),height: min(865,screen.height*0.9))
        web = WKWebView(frame: rect, configuration: cfg)
        web.uiDelegate = self
        web.navigationDelegate = self
        window = NSWindow(contentRect: rect, styleMask: [.titled,.resizable,.closable,.miniaturizable], backing: .buffered, defer: false)
        window.title = "潮间日记"
        window.contentMinSize = NSSize(width: 860,height: 580)
        window.isReleasedWhenClosed = false
        window.contentView = web
        window.center()
        let base = Bundle.main.resourceURL!
        web.loadFileURL(base.appendingPathComponent("index.html"), allowingReadAccessTo: base)
        if !testing {
            window.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps: true)
        } else {
            DispatchQueue.main.asyncAfter(deadline: .now()+15) { exit(2) }
        }
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if testing {
            webView.evaluateJavaScript("""
            (() => {
              openProfiles()
              document.querySelector('[data-choice=free]').click()
              const check = localStorage.getItem('tidal-journal-1')
              if (!check || !document.querySelector('.intro')) throw Error('initialization')
              if (document.querySelector('#guide').open) document.querySelector('#skipGuide').click()
              document.querySelector('[data-act=market]').click()
              if (!document.querySelector('#gear5')) throw Error('market')
              return 'WebKit OK · ' + document.title + ' · ' + document.querySelectorAll('.spot').length + ' spots'
            })()
            """) { result, error in
                if let result = result as? String { print(result); exit(0) }
                print(error as Any); exit(1)
            }
        }
    }
    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel()
        panel.allowedContentTypes = [.json]
        panel.beginSheetModal(for: window) { response in
            completionHandler(response == .OK ? panel.urls : nil)
        }
    }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "saveBackup", message.frameInfo.isMainFrame,
              web.url == Bundle.main.url(forResource: "index", withExtension: "html"),
              let text = message.body as? String else { return }
        let panel = NSSavePanel()
        panel.allowedContentTypes = [.json]
        panel.nameFieldStringValue = "潮间日记存档.json"
        panel.beginSheetModal(for: window) { response in
            guard response == .OK, let url = panel.url else { return }
            do {
                try text.write(to: url, atomically: true, encoding: .utf8)
                self.web.evaluateJavaScript("document.getElementById('saveStatus')?.replaceChildren('存档已导出。')")
            } catch {
                NSAlert(error: error).beginSheetModal(for: self.window)
            }
        }
    }
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if navigationAction.navigationType == .linkActivated, let url = navigationAction.request.url, url.scheme == "https" {
            NSWorkspace.shared.open(url)
        }
        return nil
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
}
