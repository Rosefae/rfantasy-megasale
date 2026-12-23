import sharp from 'sharp';
import { glob, globSync } from 'glob';
// import { rename, readdir } from 'node:fs/promises';
// import path from 'node:path';
// import axios from 'axios';

import {
    coversDirPath,
    getCoverSlug,
    trimIfExists,
    readAllCsvs
} from "./utils.mjs";

// async function fixOriginalsFileName() {
//     const files = await readdir(coversDirPath + "originals");
//     console.log(files);
//     for (let file of files) {
//         const oldPath = path.join(coversDirPath + "originals", file);
//         const { dir, name, ext } = path.parse(oldPath);
//         const stringSplit = name.split("-"),
//             title = stringSplit[0],
//             author = stringSplit[1];
//         const newName = getCoverSlug(author, title);
//         await rename(oldPath, path.join(dir, newName + ext));
//     }
// }

// async function fetchOriginalsFromUrl() {
//     readAllCsvs(async (row) => {
//         let title = trimIfExists(row["Book Title"]);
//         if (title === "") {
//             return;
//         }

//         let author = trimIfExists(row["Author name"]);
//         let coverSlug = getCoverSlug(author, title);

//         let remoteUrl = trimIfExists(row["Cover image"]) || trimIfExists(row["Cover image URL"]);

//         if (remoteUrl === "") return;

//         try {
//             const imgResponse = await axios({
//                 method: "get",
//                 url: remoteUrl,
//                 responseType: "arraybuffer",
//                 timeout: 10000
//             });

//             await sharp(Buffer.from(imgResponse.data, "binary"))
//                 .jpeg()
//                 .toFile(coversDirPath + "originals/" + coverSlug + ".jpg");
//         } catch (e) {
//             console.log(`Couldn't fetch cover for ${title} by ${author} (${remoteUrl})`);
//             console.log(e.message);
//         }
//     });
// }

async function processOriginals() {
    readAllCsvs(async (row) => {
        let title = trimIfExists(row["Book Title"]);
        if (title === "") {
            return;
        }

        let author = trimIfExists(row["Author name"]);
        let coverSlug = getCoverSlug(author, title);

        let coverGlob = `${coversDirPath}originals/${coverSlug}.{png,jpg,jpeg,gif,webp}`,
            coverPaths = await glob(coverGlob),
            coverPath = coverPaths[0];

        if (!coverPath) {
            console.log("No file found for " + coverSlug);
            return
        }

        try {
            await sharp(coverPath)
                .resize({ width: 240, height: 240, fit: "inside", withoutEnlargement: true })
                // .jpeg({ quality: 30 })
                .webp({ quality: 20 })
                .toFile(`${coversDirPath}processed/${coverSlug}.webp`);
        } catch (e) {
            console.log("Error processing image for " + coverSlug);
            console.log(e);
        }
    });
}

// fixOriginalsFileName();
// fetchOriginalsFromUrl();
processOriginals();

