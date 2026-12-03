## Dudu uses Make.com to automate repetitive work

- Dudu recommends Make.com (his link carries a Toolfolio partner code) in an Oct 15, 2024 Toolfolio newsletter. He describes it as a no-code platform for visually building, automating and integrating workflows across apps.
- He spent a weekend learning it and calls that the "best decision ever!"
- He endorses its idea of "Work the way you imagine".
- He shows three automations, ordered from easiest to more complex. They combine Google Sheets, GPT Assistants, RSS, HTTP requests and Google Drive.
- Recurring pattern: watch a source, send the data to GPT with specific instructions, split the output into variables, then write each variable to its own sheet cell.

## Automating Toolfolio tool submissions with Make.com and a GPT Assistant

Checking every link submitted to Toolfolio just to learn what each tool did took Dudu too long. This problem is why he first tried Make.com.

1. A "submit Suggestions" form on Toolfolio.io sends entries to a Google Sheet.
2. A Google Sheets module watches the sheet for new rows (new tool suggestions).
3. The submitted URL goes to a custom GPT Assistant with set instructions. It returns Tool Name, Tool Description and a Slug generated from the description, comma-separated.
4. The Tools module's "set multiple variables", using a split function on every comma, breaks the answer into variables.
5. A second Google Sheets module writes each variable into a chosen column of the original sheet, using a Get function (e.g. the first variable into column E).

## RSS-to-social-post pipeline using Rss.app, GPT Assistants and Google Sheets

Dudu built this as part of a bigger project he was considering.

1. Create a free feed in Rss.app, filtered by topic or source. He notes it can also track social media accounts, YouTube channels and Telegram.
2. Paste the feed link into Make.com's RSS module.
3. A GPT Assistant takes each item's title and description and returns four fields: Original Title, Original Description, New Title and Social Media Friendly Description.
4. The assistant separates the fields with `###`, and the Tools module splits on that delimiter into variables.
5. A second GPT Assistant uses the article URL from the feed to scrape the page and write a longer, more complete description.
6. The results are pasted into a Google Sheet, with author and source URL in columns G and H.

## Scraping CMS pages into structured data and images

Dudu's most complex automation saves him hours per run. He does not disclose its actual use case.

**Extracting text**
- Watch a specific sheet column for new URLs.
- Use an HTTP module GET request to fetch each page's HTML.
- Use two GPT modules to pull information from the HTML: one plain text completion, and one Assistant that returns an array of information.
- Because the URLs are CMS pages with the same structure, he tells GPT which section to look in ("found in 'section'").
- Split the output and paste it into specific sheet cells.

**Extracting images**
- Another GPT Assistant retrieves image URLs from specific page sections. The Tools module splits them into variables.
- A Router module sends the flow down two separate paths.
- Path 1: create a Google Drive folder named from the extracted info. A repeater (set to 5) then downloads each image with HTTP "Get a File" and saves it to the folder, named from previously extracted text.
- An error-handling module ignores missing images when there are fewer than 5 links, so the whole automation doesn't break.
- Path 2: GPT finds another image URL elsewhere in the HTML, HTTP downloads it, and Drive saves it to a different folder.

## Time saved: 5 hours of manual work in about 5 minutes

- The complex automation processes 20 links in about 5 minutes.
- Doing it manually takes Dudu about 15 minutes per link, so 20 links is 5 hours of "tedious work".
- He had 500+ links to get through, which he puts at 125 hours saved on the same boring task.
