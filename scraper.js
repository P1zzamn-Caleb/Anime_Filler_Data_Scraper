import * as cheerio from 'cheerio';
import fs from 'fs';

const mainURL="https://www.animefillerlist.com/shows";
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

let allAnimeData = [];

const seriesTitlesAndUrls = await extractLinks();
for (const item of seriesTitlesAndUrls) {
  allAnimeData.push({
    title: item.title,
    episodeList: await getEpisodeType(item.url)
  })

  // so i dont overload their server
  await delay(300);
}

fs.writeFileSync('anime_data.json', JSON.stringify(allAnimeData, null, 2), 'utf-8');
console.log('Saved anime_data.json!');



// Link extractor
async function extractLinks(){
    let seriesTitlesAndUrls = [];

    const SeriesRes = await fetch(mainURL);
    if (!SeriesRes.ok) throw new Error(`Main page error: ${SeriesRes.status}`);
    const seriesHtml = await SeriesRes.text();
    //removes potential error causing html lines
    const safeHtml = seriesHtml.replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi, '');
    
    // loads html doc
    const doc = cheerio.load(safeHtml);

    // gets all links from document
    const allLinks = doc("#ShowList a").toArray();

    // Gets URL that goes to the episode list of every series
    allLinks.forEach(linkEl => {
        const titleEl = doc(linkEl);
        const rawHref = linkEl ? doc(linkEl).attr("href") : null;
        const fullURL = rawHref ? new URL(rawHref, mainURL).href : null;
        if(fullURL?.startsWith((mainURL))){
          seriesTitlesAndUrls
          .push({
            title: titleEl.text().trim(),
            url: fullURL
          });
        }
    });

    const uniqueSeriesTitlesAndUrls = Array.from(
      new Map(seriesTitlesAndUrls.map(item => [item.url, item])).values()
    );
    

    return uniqueSeriesTitlesAndUrls;
}

// Gets the episodeType through the information contained on the 
// Website page
async function getEpisodeType(url){
  let episodeList = [];
  // gets Html Doc from the series website
  const SeriesRes = await fetch(url);
  if (!SeriesRes.ok) throw new Error(`Main page error: ${SeriesRes.status}`);
  const seriesHtml = await SeriesRes.text();
  //removes potential error causing html lines
  const safeHtml =seriesHtml.replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi, '');

  // laods html doc
  const doc = cheerio.load(safeHtml);

    // gets a list of all episode numbers listed on the website page
    let allEpisodes = doc("#Condensed span.Episodes a").toArray().filter(
          (a) => doc(a).text().trim()
        );

    allEpisodes.forEach(episode => {
      try{
        // gets episode type if episode number is found
        const episodeEl = doc(episode);
        const episodeParent = episodeEl.parent().parent();

        if(episodeEl.text().trim().includes("-")){
          const  [firstNum, lastNum] = episodeEl.text().trim().split("-");
          for(let episodeNum = Number(firstNum); episodeNum <= Number(lastNum); episodeNum++){
            episodeList.push({
              episodeType: episodeParent
                .find("span.Label")
                .text()
                .replace("Episodes:", "")
                .trim(),
              episodeNumber: episodeNum.toString(),
              episodePopupDisplayNumber: episodeEl.text().trim()
            });
          }
        }else{

          episodeList.push({
            episodeType: episodeParent
              .find("span.Label")
              .text()
              .replace("Episodes:", "")
              .trim(),
            episodeNumber: episodeEl.text().trim(),
            episodePopupDisplayNumber: episodeEl.text().trim()
          });
        }
        

      } catch(error){
        console.log("getEpisodeType error: ", error);
      }
    });
    
    // returns episode type and episode, if the episode was not found 
    // it passes back the episode number that was origionally passed into it
    return episodeList;
}


