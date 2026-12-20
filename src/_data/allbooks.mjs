import csv from 'csvtojson';
import axios from 'axios';
import sharp from 'sharp';
import { readFile } from 'fs'; 

const csvSlugs = [
    "form-responses",
    "spacewizard",
    "belladunn",
    "davidestes",
    "imaginaryadventures",
    "nickfelker",
    "shadowalley"
];

// TODO: fetch bingo squares from the file dynamically
// const bingoSquares = JSON.parse(await readFile("./bingo_squares.json", "utf-8", (err) => {
//     console.error("Error loading bingo squares :(");
// }));

const bingoSquares = [
    "Trans or Nonbinary Protagonist",
    "Translated",
    "Small Press/Self-Pub",
    "Unusual Transportation",
    "The Afterlife",
    "Game Changer",
    "Five Short Stories",
    "Older Protagonist",
    "Duology Part 1",
    "Book Club or Readalong Book",
    "Published in 2026",
    "Explorers and Rangers",
    "Duology Part 2",
    "One-Word Title",
    "Non-Human Protagonist",
    "Middle Grade",
    "First Contact",
    "Murder Mystery",
    "Cat Squasher",
    "Feast Your Eyes on This",
    "Published in the 70s",
    "Politics and Court Intrigue",
    "Author of Color"
];

function csvSlugToPath(slug) {
    return `src/_data/raw/${slug}.csv`;
}

function getCoverDestPath(id) {
    return `dist/_assets/covers/${id}.jpg`;
}

function trimIfExists(s) {
    if (s) {
        return s.trim();
    }
    return "";
}

class Book {
    constructor({
        sourceCsvSlug = "",
        sourceCsvRowNum = -1,
        author = "",
        title = "",
        bookType = "",
        coverSourceUrl = "",
        salePrice = "",
        salesLinks = null, // SalesLinks object
        originalPrice = "",
        seriesCount = 0,
        seriesSalesLinks = null, // SalesLinks object
        bingoTags = [],
        awardTags = []
    } = {}) {

        if (sourceCsvSlug === "") throw new Error("Missing source CSV name")
        if (sourceCsvRowNum === -1) throw new Error("Missing source CSV row index")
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
        this.bingoTags = bingoTags;
        this.awardTags = awardTags;

        let id = this.constructor.generateID(sourceCsvSlug, sourceCsvRowNum);
        this.id = id;
        this.coverSourceUrl = coverSourceUrl;
    }

    static generateID(sourceCsvSlug, sourceCsvRowNum) {
        return `${sourceCsvSlug}-${sourceCsvRowNum}`;
    }

    async fetchCover() {
        // [TODO: this probably needs to happen in a separate script pre-build instead of at build time]
        try {
            const imgResponse = await axios({
                method: "get",
                url: this.coverSourceUrl,
                responseType: "arraybuffer",
                timeout: 5000
            });

            await sharp(Buffer.from(imgResponse.data, "binary"))
                .resize({ width: 240, height: 240, fit: "inside", withoutEnlargement: true })
                .jpeg({quality: 50})
                .toFile(getCoverDestPath(this.id));

        } catch (err) {
            throw new Error(`Error getting cover image (${this.coverSourceUrl}): ${err.message}`);
        }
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

async function processCsv(csvSlug) {
    let csvPath = csvSlugToPath(csvSlug);

    let processed = await csv({
        noheader: false,
    }).fromFile(csvPath);

    let books = [];

    let rowPromises = processed.map(async (row, i) => {
        let bookTitle = trimIfExists(row["Book Title"]);
        if (bookTitle === "") {
            console.log(`Blank entry (no title) in ${csvSlug} index ${i}.`);
            return;
        }

        let salesLinks;
        try {
            salesLinks = new SalesLinks({
                ubl: trimIfExists(row["Universal Book Link (UBL) or Landing Page"]),
                directLink: trimIfExists(row["Direct"]),
                itchioLink: trimIfExists(row["Itch.io"]),
                koboLink: trimIfExists(row["Kobo"]),
                smashwordsLink: trimIfExists(row["Smashwords"]),
                googlePlayLink: trimIfExists(row["Google Play"]),
                appleLink: trimIfExists(row["Apple"]),
                bnLink: trimIfExists(row["Barnes & Noble"]),
                campfireLink: trimIfExists(row["Campfire"]),
                bookshoporgLink: trimIfExists(row["Bookshop.org"]),
                asin: trimIfExists(row["ASIN"]),
            });
        } catch (err) {
            console.log(`Bad sales links in ${csvSlug} index ${i}:`, err.message);
        }

        // construct series info
        let seriesCount = parseInt(row["Total number of books in the series which will be on sale"]) || 0;
        let seriesLinks;

        if (seriesCount > 1) {
            try {
                seriesLinks = new SalesLinks({
                    directLink: trimIfExists(row["Direct Series URL"]),
                    itchioLink: trimIfExists(row["Itch.io Series URL"]),
                    koboLink: trimIfExists(row["Kobo Series URL"]),
                    smashwordsLink: trimIfExists(row["Smashwords Series URL"]),
                    googlePlayLink: trimIfExists(row["Google Play Series URL"]),
                    appleLink: trimIfExists(row["Apple Series URL"]),
                    bnLink: trimIfExists(row["Barnes & Noble Series URL"]),
                    campfireLink: trimIfExists(row["Campfire Series URL"]),
                    asin: trimIfExists(row["Amazon Series ASIN"])
                });
            } catch (err) {
                console.log(`Bad series info in ${csvSlug} index ${i}:`, err.message);;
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

        // call Book constructor & return
        let book;

        try {
            book = new Book({
                sourceCsvSlug: csvSlug,
                sourceCsvRowNum: i,
                author: row["Author name"],
                title: bookTitle,
                bookType: row["I am submitting a..."],
                coverSourceUrl: row["Cover image URL"] || row["Cover image"],
                salePrice: row["Sale price for the Megasale (in USD)"],
                salesLinks: salesLinks,
                originalPrice: row["Original price of the book (in USD)"],
                seriesCount: seriesCount,
                seriesSalesLinks: seriesLinks || null,
                bingoTags: bingoTags,
                awardTags: awardsTags || []
            });
            await book.fetchCover();
        } catch (err) {
            console.log(`Bad book in ${csvSlug} index ${i} (${bookTitle}):`, err.message);
            return;
        }
        books.push(book);
    });

    await Promise.all(rowPromises);

    console.log(`From ${csvSlug}: ${books.length} books`);
    return books;
}

export default async function () {
    let books = [];

    let csvPromises = csvSlugs.map(async (csvSlug) => {
        let booksFromCsv = await processCsv(csvSlug);
        
        booksFromCsv.forEach((book) => {
            books.push(book);
        });
    });

    await Promise.all(csvPromises);

    console.log(`Total books: ${books.length}`);

    return books;
}