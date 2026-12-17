import csv from 'csvtojson';

const csvSlugs = [
    "spacewizard",
];

const rawCsvPaths = csvSlugs.map((csvSlug) => {
    return `src/_data/raw/${csvSlug}.csv`
});

const amazonMarkets = [
    {
        "urlSuffix": ".com",
        "countryCode": "us"
    },
    {
        "urlSuffix": ".com.au",
        "countryCode": "au"
    },
    {
        "urlSuffix": ".com.br",
        "countryCode": "br"
    },
    {
        "urlSuffix": ".ca",
        "countryCode": "ca"
    },
    {
        "urlSuffix": ".de",
        "countryCode": "de"
    },
    {
        "urlSuffix": ".es",
        "countryCode": "es"
    },
    {
        "urlSuffix": ".fr",
        "countryCode": "fr"
    },
    {
        "urlSuffix": ".co.uk",
        "countryCode": "gb"
    },
    {
        "urlSuffix": ".in",
        "countryCode": "in"
    },
    {
        "urlSuffix": ".it",
        "countryCode": "it"
    },
    {
        "urlSuffix": ".jp",
        "countryCode": "jp"
    },
    {
        "urlSuffix": ".com.mx",
        "countryCode": "mx"
    },
    {
        "urlSuffix": ".nl",
        "countryCode": "nl"
    }
];

const wideMarkets = [
    {
        "niceName": "Direct Store",
        "uglyName": "direct"
    },
    {
        "niceName": "Kobo",
        "uglyName": "kobo"
    },
    {
        "niceName": "Google Play Store",
        "uglyName": "googlePlay"
    },
    {
        "niceName": "Apple Books",
        "uglyName": "apple"
    },
    {
        "niceName": "Barnes & Noble",
        "uglyName": "bn"
    },
    {
        "niceName": "Smashwords",
        "uglyName": "smashwords"
    },
    {
        "niceName": "Campfire",
        "uglyName": "campfire",
    },
    {
        "niceName": "Bookshop.org",
        "uglyName": "bookshoporg",
    },
    {
        "niceName": "itch.io",
        "uglyName": "itchio"
    }
];


class Book {
    constructor(
        sourceCsvSlug,
        sourceCsvRowNum,
        author,
        title,
        bookType,
        coverSourceUrl,
        salePrice,
        salesLinks, // SalesLinks object
        originalPrice = "",
        seriesInfo = null, // SeriesInfo object
        bingoTags = [],
        awardTags = []
    ) {
        this.author = author;
        this.title = title;
        this.bookType = bookType;
        this.salePrice = salePrice;
        this.salesLinks = salesLinks;
        this.originalPrice = originalPrice;
        this.hasSeries = seriesInfo === null;
        this.seriesInfo = seriesInfo;
        this.bingoTags = bingoTags;
        this.awardTags = awardTags;

        let id = generateID(sourceCsvSlug, sourceCsvRowNum);

        fetchCover(coverSourceUrl, id);
        this.id = id;
    }

    static generateID(sourceCsvSlug, sourceCsvRowNum) {
        return `${sourceCsvSlug}-${sourceCsvRowNum}`;
    }

    static fetchCover(coverSourceUrl, id) {
        // probably best to make this stay synchronous

        // load image from source url
        // use sharp to compress/resize/convert
        // save to _assets/covers/id.png
    }
}

class SalesLinks {

    constructor(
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
    ) {
        this.ubl = ubl;
        this.directLink = directLink;
        this.itchioLink = itchioLink;
        this.koboLink = koboLink;
        this.smashwordsLink = smashwordsLink;
        this.googlePlayLink = googlePlayLink;
        this.appleLink = appleLink;
        this.bnLink = bnLink;
        this.campfireLink = campfireLink;
        this.bookshoporgLink = bookshoporgLink;
        this.asin = asin;
    }
}

class SeriesInfo { }

async function processBulkCsv(csvPath) {
    let processed = await csv({
        noheader: false,
    }).fromFile(csvPath);

    let books = processed.map((row) => {
        // construct sales link
        // construct series info
        // create bingo tags list
        // create awards tags list
        // call Book constructor & return
    });

    return books;
}



export default async function () {
    let books = [];

    rawCsvPaths.forEach(async (csvPath) => {
        let booksFromCsv = await processBulkCsv(csvPath);
        books.push(booksFromCsv);
    });

    return {
        books: books // or possibly JSON.stringify first
    }; 
}