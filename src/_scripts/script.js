// Back to Top button

const backToTopBtn = document.querySelector('.back-to-top');

function backToTop() {
    window.scrollTo({top: 0});
}

backToTopBtn.addEventListener('click', backToTop);

const searchInput = document.querySelector('input[name="filter-search"]');
const amazonSelect = document.querySelector('select[name="filter-amazon"]');
const wideCheckboxes = document.querySelectorAll('.availability__wide input[type="checkbox"]');
const subscriptionCheckboxes = document.querySelectorAll('.availability__subscriptions input[type="checkbox"]');
const priceCheckboxes = document.querySelectorAll('.filters__price input[type="checkbox"]');
const booktypeCheckboxes = document.querySelectorAll('.filters__book-type input[type="checkbox"]');

const booksList = document.querySelector('.books'),
    bookTemplates = Array.from(document.querySelectorAll('.book-template'));
// Randomize
for (var i = bookTemplates.length - 1; i > 0; i--) {
    let randomIndex = Math.floor(Math.random() * bookTemplates.length);
    let newCard = document.importNode(bookTemplates[randomIndex].content, true);
    bookTemplates.splice(randomIndex, 1);
    booksList.appendChild(newCard);
}

const bookCards = booksList.querySelectorAll('.book');
const bookCardImgs = booksList.querySelectorAll('.book__image img[data-src]');

const bookEmptyMsg = document.querySelector('.empty-message');

const zonLinkPrefix = "zon-",
    subscriptionPrefix = "sub"

function getSearchFilter() {
    // title/author search
    let textFilter = searchInput.value.trim().toLowerCase();
    return textFilter;
}

function isBookMatchSearch(book, query) {
    if (!query) return false;

    const title = book.dataset.title;
    const author = book.dataset.author;

    // TODO: be more forgiving towards spaces/dots for author initials
    if (title.includes(query) || author.includes(query)) {
        return true;
    }
    else {
        return false;
    }
}

function getSimpleCheckboxFilter(checkboxes, attrname) {
    let selected = [];

    checkboxes.forEach((box) => {
        if (box.checked) {
            booksList.dataset[attrname + box.value] = true;
            selected.push(box.value);
        }
        else {
            booksList.removeAttribute("data-" + attrname + box.value);
        }
    });

    return selected;
}

function getAvailabilityFilter() {
    let availabilities = [];
    let wideChecked = false;

    // Wide markets
    wideCheckboxes.forEach((wide) => {
        if (wide.checked) {
            booksList.dataset[wide.value] = true;
            availabilities.push(wide.value);
            wideChecked = true;
        }
        else {
            booksList.removeAttribute("data-" + wide.value);
        }
    });

    // Subscriptions
    subscriptionCheckboxes.forEach((sub) => {
        if (sub.checked) {
            booksList.dataset[subscriptionPrefix + sub.value] = true;
            availabilities.push(subscriptionPrefix + sub.value);
            wideChecked = true;
        } else {
            booksList.removeAttribute("data-" + subscriptionPrefix + sub.value);
        }
    });

    // Amazon marketplace
    let amazonMarket = amazonSelect.value;

    if (amazonMarket == "default") {
        if (wideChecked) {
            amazonSelect.value = "none";
            amazonMarket = "none";
        }
        else {
            amazonMarket = "all";
        }
    }

    if (amazonMarket != "all") {
        booksList.dataset.amazon = amazonMarket;
        availabilities.push(zonLinkPrefix + amazonMarket);
    }
    else {
        booksList.removeAttribute("data-amazon");
    }

    return availabilities;
}

function isBookMatchAvailability(book, availabilities) {
    // show if book in ANY of the checked marketplaces

    // special case for hiding amazon-only books while still showing everything else
    if (availabilities.length == 1 && availabilities[0] == zonLinkPrefix + "none") {
        let wideStore = book.querySelector(".book__link:not(.book__link-zon)");
        if (wideStore) {
            return true;
        }
        else {
            return false;
        }
    }

    for (const store of availabilities) {
        if (store.startsWith(subscriptionPrefix)) {
            if (book.querySelectorAll(`[data-subscription="${store.slice(3)}"]`).length > 0) {
                return true;
            }
        } else {
            let storeLink = book.querySelector(`.book__link[data-market="${store}"]`);
            if (storeLink) {
                return true;
            }
        }
    }

    return false;
}

function isBookMatchSubscription(book, subscriptions) {
    for (const sub of subscriptions) {
        if (book.querySelectorAll(`[data-subscription="${sub}"]`).length > 0) {
            return true;
        }
    }
    return false;
}

function isBookMatchAnyOfThese(book, selectedValues, dataName) {
    for (const v of selectedValues) {
        if (book.dataset[dataName] === v) return true;
    }
    return false
}

function isAtLeastOneBookShown() {
    var result = false;
    for (const el of bookCards) {
        // if (el.checkVisibility()) {
        if (getComputedStyle(el).display !== "none") {  // faster than checkVisibility()
            result = true;
            break;
        }
    }
    return result;
}

function setFilter() {
    const textFilter = getSearchFilter();
    const availabilityFilters = getAvailabilityFilter();
    const priceFilter = getSimpleCheckboxFilter(priceCheckboxes, "price");
    const booktypeFilter = getSimpleCheckboxFilter(booktypeCheckboxes, "booktype");

    if (textFilter) {
        booksList.dataset.query = textFilter;
    }
    else {
        booksList.removeAttribute("data-query");
    }

    if (availabilityFilters.length > 0) {
        booksList.dataset.storefilter = true;
    }
    else {
        booksList.removeAttribute("data-storefilter");
    }

    if (priceFilter.length > 0) {
        booksList.dataset.pricefilter = true;
    }
    else {
        booksList.removeAttribute("data-pricefilter");
    }

    if (booktypeFilter.length > 0) {
        booksList.dataset.booktypefilter = true;
    }
    else {
        booksList.removeAttribute("data-booktypefilter");
    }

    bookCards.forEach((book) => {
        if (isBookMatchSearch(book, textFilter)) {
            book.classList.add("search-match");
        }
        else {
            book.classList.remove("search-match");
        }

        if (isBookMatchAvailability(book, availabilityFilters)) {
            book.classList.add("availability-match");
        }
        else {
            book.classList.remove("availability-match");
        }

        if (isBookMatchAnyOfThese(book, priceFilter, "saleprice")) {
            book.classList.add("price-match");
        }
        else {
            book.classList.remove("price-match");
        }

        if (isBookMatchAnyOfThese(book, booktypeFilter, "booktype")) {
            book.classList.add("booktype-match");
        }
        else {
            book.classList.remove("booktype-match");
        }
    });

    if (isAtLeastOneBookShown()) {
        bookEmptyMsg.setAttribute("hidden", true);
    }
    else {
        bookEmptyMsg.removeAttribute("hidden");
    }

    // set current filter configuration to localStorage
    let currentFilterString = JSON.stringify({
        textFilter: textFilter,
        availabilityFilters: availabilityFilters,
        priceFilter: priceFilter,
        booktypeFilter: booktypeFilter
    });
    localStorage.setItem("megasaleFilter", currentFilterString);
}

// card intersection observer
let observer = new IntersectionObserver((entries, self) => {
    entries.forEach(entry => {
        let img = entry.target
        if (entry.isIntersecting) {
            clearTimeout(img.unloadTimer);
            if (!img.hasAttribute("src")) img.setAttribute("src", entry.target.dataset.src);
        } else {
            // slight delay for rapid changes in intersection
            clearTimeout(img.unloadTimer);
            img.unloadTimer = setTimeout(() => {
                img.removeAttribute("src");
            }, 300);
        }
    });
}, {
    root: document.documentElement,
    rootMargin: "0px",
    threshold: 1.0
});

bookCardImgs.forEach(img => { observer.observe(img); });

// Filter event listeners
searchInput.addEventListener("input", setFilter);
amazonSelect.addEventListener("change", setFilter);
wideCheckboxes.forEach((el) => {
    el.addEventListener("change", setFilter);
});
priceCheckboxes.forEach((el) => {
    el.addEventListener("change", setFilter);
});
booktypeCheckboxes.forEach((el) => {
    el.addEventListener("change", setFilter);
});
subscriptionCheckboxes.forEach((el) => {
    el.addEventListener("change", setFilter);
});

const currentFilterObj = JSON.parse(localStorage.getItem("megasaleFilter"));

// searchInput.value = currentFilterObj.textFilter;
// removing this because it feels weird as a UX

try {
    if (currentFilterObj.availabilityFilters.len > 0) {
        if (currentFilterObj.availabilityFilters[0].startsWith(zonLinkPrefix)) {
            let amazonMarketPrefixed = currentFilterObj.availabilityFilters.shift();
            let amazonMarket = amazonMarketPrefixed.slice(4);
            amazonSelect.value = amazonMarket;
        }
    }

    wideCheckboxes.forEach((checkbox) => {
        if (currentFilterObj.availabilityFilters.includes(checkbox.value)) {
            checkbox.checked = true;
        }
    });

    subscriptionCheckboxes.forEach((checkbox) => {
        if (currentFilterObj.availabilityFilters.includes(subscriptionPrefix + checkbox.value)) {
            checkbox.checked = true;
        }
    });

    priceCheckboxes.forEach((checkbox) => {
        if (currentFilterObj.priceFilter.includes(checkbox.value)) {
            checkbox.checked = true;
        }
    });

    booktypeCheckboxes.forEach((checkbox) => {
        if (currentFilterObj.booktypeFilter.includes(checkbox.value)) {
            checkbox.checked = true;
        }
    })
} catch (e) {
    console.log("Missing or malformed currentFilterObj from local storage");
}

setFilter();

function loadingAnim() {
    const loadingEls = document.querySelectorAll(".loading");

    loadingEls.forEach((el) => {
        el.classList.add("loaded");
        el.classList.remove("loading");
    });
}

// if loading takes too long, we show everything anyway
loadingTimeout = setTimeout(() => {
    console.log("onload event took more than 500ms");
    loadingAnim();
}, 500);

window.addEventListener("load", () => {
    console.log("loaded");
    clearTimeout(loadingTimeout);   // does nothing if passed ID is invalid
    loadingAnim();
})