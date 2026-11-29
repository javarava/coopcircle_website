// Paystack returns the member here with ?reference=… (or ?trxref=…).
// Tell the Coop Member tab, show a Close button, then try to close the page.
(() => {
  const params = new URLSearchParams(location.search);
  const reference = params.get("reference") || params.get("trxref") || "";
  const close = document.getElementById("pay-close");
  const refLine = document.getElementById("pay-reference");
  const note = document.getElementById("pay-note");

  // A browser tab opened by the app still has its opener; a different origin
  // needs postMessage rather than the app's own BroadcastChannel.
  if (reference && window.opener) {
    window.opener.postMessage(
      { type: "coopcircle-payment-return", reference },
      "https://member.coopcirclehq.com",
    );
  }

  if (reference && refLine) {
    refLine.textContent = `Reference ${reference}`;
    refLine.hidden = false;
  }

  // In the in-app WebView the Flutter side supplies this channel, so the
  // button can close the WebView with the reference. window.close() covers a
  // normal popup; neither works in an ordinary tab the member opened.
  const tryClose = () => {
    if (reference && window.flutter_inappwebview?.callHandler) {
      window.flutter_inappwebview.callHandler("CoopCirclePay", reference);
      return true;
    }
    if (window.opener) {
      window.close();
      return true;
    }
    return false;
  };

  const fallBack = () => {
    if (note) note.textContent = "You can close this tab.";
  };

  // Give the message a moment to be read before offering Close, then close
  // on a timer if the page can. If it can't, the button stays available.
  setTimeout(() => {
    if (close) close.hidden = false;
  }, 1500);
  setTimeout(() => {
    if (!tryClose()) fallBack();
  }, 6000);

  close?.addEventListener("click", () => {
    if (!tryClose()) fallBack();
  });
})();
