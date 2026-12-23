import sharp from 'sharp';
import { glob, globSync } from 'glob';

import {
    coversDirPath,
    getCoverSlug,
    trimIfExists,
    readAllCsvs
} from "./utils.mjs";

readAllCsvs(async (row, i) => {
    let title = trimIfExists(row["Book Title"]);
    if (title === "") {
        return;
    }

    let author = trimIfExists(row["Author name"]);
    let coverSlug = getCoverSlug(author, title);

    let coverGlob = `${coversDirPath}originals/${coverSlug}.{png,jpg,jpeg}`,
        coverPaths = await glob(coverGlob),
        coverPath = coverPaths[0];
    
    if (!coverPath) {
        console.log("No file found for " + coverSlug);
        return
    }

    try {
        await sharp(coverPath)
            .resize({ width: 240, height: 240, fit: "inside", withoutEnlargement: true })
            .jpeg({ quality: 30 })
            .toFile(`${coversDirPath}processed/${coverSlug}.jpg`);
    } catch (e) {
        console.log("Error processing image for " + coverSlug);
        console.log(e);
    }
});