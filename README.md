### Anime Filler Data Scraper

A GitHub Actions workflow that automatically runs scraper.js every Sunday at 3:00 AM to retrieve the latest episode classifications from [Anime Filler List](https://www.animefillerlist.com/).

- Automatically scrapes and processes updated filler episode information.
- Ensures the existing JSON database is only updated if scraping completes successfully.
- Prevents failed scraping attempts from overwriting the existing data.
- Automatically commits and pushes successful updates to the repository.

This keeps the extension's filler database up to date while protecting existing data from unsuccessful scraping attempts.
