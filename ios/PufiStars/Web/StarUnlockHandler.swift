import UIKit
import WebKit

/// Canal separat: nu schimbă contractul existent native.call/native.on.
@MainActor
final class StarUnlockHandler: NSObject, WKScriptMessageHandler {
    weak var webView: WKWebView?
    private var sequence = StarTapSequence()

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.webView === webView,
              let isStar = message.body as? Bool else { return }
        guard UIApplication.shared.applicationState == .active else {
            sequence.reset()
            return
        }
        let complete = sequence.register(isStar: isStar, now: ProcessInfo.processInfo.systemUptime)
        #if DEBUG
        if isStar { NSLog("Pufi star sequence: %ld, complete=%d", sequence.count, complete) }
        #endif
        if complete, PurchaseService.shared.unlockFromStar() {
            webView?.evaluateJavaScript("window.__setPremium && window.__setPremium(true)")
            UINotificationFeedbackGenerator().notificationOccurred(.success)
        }
    }

    static let script = #"""
    (() => {
      const markStar = () => {
        const title = document.getElementById('hm-title');
        if (!title || title.querySelector('[data-pufi-unlock-star]')) return;
        for (const node of Array.from(title.childNodes)) {
          if (node.nodeType !== Node.TEXT_NODE) continue;
          const offset = node.textContent.indexOf('⭐');
          if (offset < 0) continue;
          const fragment = document.createDocumentFragment();
          fragment.append(document.createTextNode(node.textContent.slice(0, offset)));
          const star = document.createElement('span');
          star.dataset.pufiUnlockStar = '1';
          star.textContent = '⭐';
          star.setAttribute('role', 'button');
          star.setAttribute('aria-label', '⭐');
          star.tabIndex = 0;
          star.style.touchAction = 'manipulation';
          star.style.userSelect = 'none';
          star.style.webkitUserSelect = 'none';
          fragment.append(star, document.createTextNode(node.textContent.slice(offset + 1)));
          node.replaceWith(fragment);
          break;
        }
      };
      const send = value => window.webkit.messageHandlers.pufiStarUnlock.postMessage(value);
      const isHomeStar = target => {
        const home = document.getElementById('hm-root');
        return !!target.closest?.('[data-pufi-unlock-star]') && !!home &&
               !home.hidden && !home.inert && !document.querySelector('.pa-overlay,.pl-ov');
      };
      document.addEventListener('pointerdown', event => {
        if (event.isTrusted && !isHomeStar(event.target)) send(false);
      }, {capture:true, passive:true});
      document.addEventListener('pointerup', event => {
        if (event.isTrusted && event.isPrimary) send(isHomeStar(event.target));
      }, {capture:true, passive:true});
      document.addEventListener('pointercancel', event => {
        if (event.isTrusted) send(false);
      }, {capture:true, passive:true});
      // VoiceOver poate activa controlul prin click fără pointer; nu dublăm atingerile.
      document.addEventListener('click', event => {
        if (event.isTrusted && event.detail === 0) send(isHomeStar(event.target));
      }, true);
      document.addEventListener('keydown', event => {
        if (!event.isTrusted || event.repeat || !['Enter', ' '].includes(event.key) ||
            !isHomeStar(event.target)) return;
        event.preventDefault();
        send(true);
      });
      document.addEventListener('visibilitychange', () => send(false));
      const start = () => {
        markStar();
        new MutationObserver(markStar).observe(document.body, {childList:true, subtree:true});
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
      else start();
    })();
    """#
}
