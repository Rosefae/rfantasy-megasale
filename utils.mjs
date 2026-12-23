import csv from 'csvtojson';
import { glob } from 'glob';

const csvDirPath = "src/_data/raw/";
export const coversDirPath = "src/_assets/covers/";

const csvPaths = await glob(csvDirPath + "*.csv");

export function slugify(s) {
    let result = "";
    for (let c of s) {
        c = c.toLowerCase();
        if (('a' <= c && c <= 'z') || ('0' <= c && c <= '9')) {
            result += c;
        }
    }
    return result;
}

export function getCoverSlug(author, title) {
    return `${slugify(author)}-${slugify(title)}`;
}

export function trimIfExists(s) {
    if (s) {
        return s.trim();
    }
    return "";
}

export async function readCsv(csvPath, doForEachRow) {
    let processed = await csv({
        noheader: false,
        flatKeys: true
    }).fromFile(csvPath);

    console.log("Processing " + csvPath);

    return await Promise.all(processed.map(doForEachRow));
}

export async function readAllCsvs(doForEachRow) {
    await Promise.all(csvPaths.map(async (csvPath) => {
        await readCsv(csvPath, doForEachRow);
    }));
}