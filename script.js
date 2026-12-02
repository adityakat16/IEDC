function loadPartial(containerId, url, label) {
    const container = document.getElementById(containerId);
    if (!container) {
        return;
    }

    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error(`${url} request failed: ${response.status}`);
            }

            return response.text();
        })
        .then(html => {
            container.innerHTML = html;
        })
        .catch(error => {
            console.error(`${label} loading error:`, error);
        });
}

function loadScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.onload = resolve;
        script.onerror = () => reject(new Error(`Unable to load ${src}`));
        document.head.appendChild(script);
    });
}

loadPartial("navbar", "Navbar.html", "Navbar");
loadPartial("footer", "footer.html", "Footer");
loadScript("bg-animation.js")
    .catch(error => {
        console.error("Background animation loading error:", error);
    });
