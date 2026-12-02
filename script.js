function loadPartial(containerId, url, label) {
    const container = document.getElementById(containerId);
    if (!container) {
        return Promise.resolve();
    }

    return fetch(url)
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

document.querySelectorAll("[data-archive-carousel]").forEach(carousel => {
    const slides = Array.from(carousel.querySelectorAll(".archive-slide"));
    const dots = Array.from(carousel.querySelectorAll("[data-carousel-slide]"));
    let activeSlide = 0;

    function showSlide(index) {
        activeSlide = (index + slides.length) % slides.length;
        slides.forEach((slide, slideIndex) => {
            slide.hidden = slideIndex !== activeSlide;
        });
        dots.forEach((dot, dotIndex) => {
            const isActive = dotIndex === activeSlide;
            dot.classList.toggle("is-active", isActive);
            dot.setAttribute("aria-pressed", String(isActive));
        });
    }

    carousel.querySelectorAll("[data-carousel-direction]").forEach(button => {
        button.addEventListener("click", () => {
            showSlide(activeSlide + Number(button.dataset.carouselDirection));
        });
    });

    dots.forEach((dot, index) => {
        dot.addEventListener("click", () => showSlide(index));
    });
});

const pageLoader = document.getElementById("page-loader");
const loaderStartedAt = performance.now();
const pageLoad = new Promise(resolve => {
    if (document.readyState === "complete" || document.querySelector("iframe")) {
        resolve();
    } else {
        window.addEventListener("load", resolve, { once: true });
    }
});
const sharedResources = Promise.all([
    loadPartial("navbar", "Navbar.html", "Navbar"),
    loadPartial("footer", "footer.html", "Footer"),
    loadScript("bg-animation.js").catch(error => {
        console.error("Background animation loading error:", error);
    }),
    pageLoad
]);
let loadingTimeoutId;
const loadingTimeout = new Promise(resolve => {
    loadingTimeoutId = window.setTimeout(resolve, 8000);
});

Promise.race([sharedResources, loadingTimeout]).then(() => {
    window.clearTimeout(loadingTimeoutId);
    const remainingDisplayTime = Math.max(0, 350 - (performance.now() - loaderStartedAt));
    window.setTimeout(() => {
        if (!pageLoader) {
            return;
        }

        pageLoader.classList.add("is-hidden");
        window.setTimeout(() => pageLoader.remove(), 400);
    }, remainingDisplayTime);
});
