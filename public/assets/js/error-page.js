(function () {
  var statusMap = {
    404: { title: "Page Not Found",          message: "The page you are looking for could not be found. It may have been moved or the URL may be incorrect." },
    500: { title: "Internal Server Error",   message: "An unexpected server error occurred. Please try again later or contact your system administrator." },
    501: { title: "Not Implemented",         message: "The server does not support the functionality required to fulfil this request." },
    502: { title: "Bad Gateway",             message: "The server received an invalid response from an upstream server. Please try again later." },
    503: { title: "Service Unavailable",     message: "The service is temporarily unavailable. Please try again in a few minutes or contact your system administrator." },
    504: { title: "Gateway Timeout",         message: "The server did not receive a timely response from an upstream server. Please try again later." }
  };

  var params = new URLSearchParams(window.location.search);
  var code = parseInt(params.get("code") || "500", 10);
  var info = statusMap[code] || { title: "Server Error", message: "An unexpected error occurred. Please try again later or contact your system administrator." };

  document.getElementById("errorCode").textContent = code;
  document.getElementById("errorTitle").textContent = info.title;
  document.getElementById("errorMessage").textContent = info.message;
})();
