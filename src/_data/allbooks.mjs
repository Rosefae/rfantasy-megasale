import {
    getCoverSlug,
    readAllCsvs,
    trimIfExists
} from '../../utils.mjs';

import bingoSquares from "./bingo_squares.json" with { type: "json" }
import subscriptionServices from "./subscription_services.json" with { type: "json" }

class Book {
    constructor({
        author = "",
        title = "",
        bookType = "",
        coverSourceUrl = "",
        salePrice = "",
        salesLinks = null, // SalesLinks object
        originalPrice = "",
        seriesCount = 0,
        seriesSalesLinks = null, // SalesLinks object
        subscriptionServices = [],
        bingoTags = [],
        awardTags = []
    } = {}) {

        if (title === "") throw new Error("Missing book title");
        if (author === "") throw new Error("Missing book author");
        if (salePrice === "") throw new Error("Missing book sale price");
        if (coverSourceUrl === "") throw new Error("Missing cover URL");

        if (salesLinks === null && (seriesCount === 0 || seriesSalesLinks === null))
            throw new Error("Missing sales links");

        this.author = author;
        this.title = title;
        this.bookType = bookType;
        this.salePrice = salePrice;
        this.salesLinks = salesLinks;
        this.originalPrice = originalPrice;
        this.hasSeries = seriesCount !== 0 && seriesSalesLinks !== null;
        this.seriesLinks = seriesSalesLinks;
        this.subscriptionServices = subscriptionServices;
        this.bingoTags = bingoTags;
        this.awardTags = awardTags;

        this.coverFilename = getCoverSlug(author, title) + ".webp";
    }
}

class SalesLinks {
    constructor({
        ubl = "",
        directLink = "",
        itchioLink = "",
        koboLink = "",
        smashwordsLink = "",
        googlePlayLink = "",
        appleLink = "",
        bnLink = "",
        campfireLink = "",
        bookshoporgLink = "",
        asin = ""
    } = {}) {

        if (
            ubl == "" &&
            directLink == "" &&
            itchioLink == "" &&
            koboLink == "" &&
            smashwordsLink == "" &&
            googlePlayLink == "" &&
            appleLink == "" &&
            bnLink == "" &&
            campfireLink == "" &&
            bookshoporgLink == "" &&
            asin == ""
        ) {
            throw new Error("No sales links given!");
        }

        this.ubl = ubl;
        this.direct = directLink;
        this.asin = asin;
        this.itchio = itchioLink;
        this.kobo = koboLink;
        this.smashwords = smashwordsLink;
        this.google = googlePlayLink;
        this.apple = appleLink;
        this.bn = bnLink;
        this.campfire = campfireLink;
        this.bookshoporg = bookshoporgLink;
    }
}

async function processData() {
    let books = [];

    await readAllCsvs(async (row) => {
        let bookTitle = row["Book Title"];
        if (bookTitle === "") {
           return;
        }

        // normalize sale price
        let salePrice = row["Sale price for the Megasale (in USD)"];
        if (salePrice === "") {
            console.log("Missing sale price for " + bookTitle);
            return;
        }
        if (salePrice !== "FREE" && salePrice.charAt(0) !== "$") {
            salePrice = "$" + salePrice;
        }

        // normalize original price
        let originalPrice = row["Original price of the book (in USD)"];
        if (originalPrice === "") {
            console.log("Missing original price for " + bookTitle);
            return;
        }
        if (originalPrice === "0") {
            originalPrice = "FREE";
        }
        if (originalPrice !== "FREE" && originalPrice.charAt(0) !== "$") {
            originalPrice = "$" + originalPrice;
        }
        if (/^\d+$/.test(originalPrice.slice(1))) {
            originalPrice += ".00";
        }

        let salesLinks;
        let asin = row["ASIN"];
        if (asin.toLowerCase() === "none") {
            asin = "";
        }

        try {
            salesLinks = new SalesLinks({
                ubl: row["Universal Book Link (UBL) or Landing Page"],
                directLink: row["Direct"],
                itchioLink: row["Itch.io"],
                koboLink: row["Kobo"],
                smashwordsLink: row["Smashwords"],
                googlePlayLink: row["Google Play"],
                appleLink: row["Apple"],
                bnLink: row["Barnes & Noble"],
                campfireLink: row["Campfire"],
                bookshoporgLink: row["Bookshop.org"],
                asin: asin,
            });
        } catch (err) {
            console.log(`Bad sales for ${bookTitle}:`, err.message);
        }

        // construct series info
        let bookType = row["I am submitting a..."];
        let seriesCount = parseInt(row["Total number of books in the series which will be on sale"]) || 0;
        let seriesLinks;
        let seriesAsin = row["Amazon Series ASIN"];
        if (seriesAsin.toLowerCase() === "none") {
            seriesAsin = "";
        }

        if (seriesCount > 1) {
            try {
                seriesLinks = new SalesLinks({
                    directLink: row["Direct Series URL"],
                    itchioLink: row["Itch.io Series URL"],
                    koboLink: row["Kobo Series URL"],
                    smashwordsLink: row["Smashwords Series URL"],
                    googlePlayLink: row["Google Play Series URL"],
                    appleLink: row["Apple Series URL"],
                    bnLink: row["Barnes & Noble Series URL"],
                    campfireLink: row["Campfire Series URL"],
                    asin: seriesAsin
                });
            } catch (err) {
                console.log(`Bad series info for ${bookTitle}:`, err.message);;
                seriesCount = 0;
            }
        }

        // create bingo tags list
        let bingoTags = [];

        for (const bingoName of bingoSquares) {
            let rowHeading = `r/Fantasy 2026 Bingo squares for your book [${bingoName}]`,
                rowValue = row[rowHeading].trim();

            if (rowValue == "Normal") {
                bingoTags.push({
                    name: bingoName,
                    isHardmode: false
                });
            } else if (rowValue == "Hard Mode") {
                bingoTags.push({
                    name: bingoName,
                    isHardmode: true
                });
            }
        }

        // create awards tags list
        let awardsTags;

        if (row["Contests and Awards"] !== "") {
            awardsTags = row["Contests and Awards"].split(",");
            for (let i = 0; i < awardsTags.length; i++) {
                awardsTags[i] = awardsTags[i].trim();
            }

            let otherIndex = awardsTags.indexOf("Other");
            if (otherIndex !== -1 && Object.hasOwn(row, "Other")) {
                awardsTags.splice(otherIndex, 1);

                let otherAwards = row["Other"].split(",");
                for (const award of otherAwards) {
                    awardsTags.push(award.trim());
                }
            }
        }

        // Subscription services
        let subscriptionsString = row["Is your book in a subscription service?"];
        let subscriptions;

        if (subscriptionsString !== "" && subscriptionsString !== "Not on a subscription service") {
            subscriptions = subscriptionsString.split(",");
            for (let i = 0; i < subscriptions.length; i++) {
                subscriptions[i] = subscriptions[i].trim();
            }

            subscriptions.sort((a, b) => {
                return subscriptionServices.indexOf(a) - subscriptionServices.indexOf(b);
            });
        }

        // call Book constructor & return
        let book;

        try {
            book = new Book({
                author: row["Author name"],
                title: bookTitle,
                bookType: bookType,
                coverSourceUrl: row["Cover image URL"] || row["Cover image"],
                salePrice: salePrice,
                salesLinks: salesLinks,
                originalPrice: originalPrice,
                seriesCount: seriesCount,
                seriesSalesLinks: seriesLinks || null,
                subscriptionServices: subscriptions,
                bingoTags: bingoTags,
                awardTags: awardsTags || []
            });
        } catch (err) {
            console.log(`Bad book (${bookTitle}): `, err.message);
            return;
        }
        books.push(book);
    });

    console.log(`${books.length} books processed`);

    return books;
}

export default async function () {
    let books = await processData();

    return books;
}