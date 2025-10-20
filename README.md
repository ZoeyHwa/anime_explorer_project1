Anime Explorer
This is a web app I built for my "System Design: Databases and Dynamic Data" course. It's a clean and simple site for browsing and discovering Japanese anime.

The app pulls data directly from the Jikan API, so you can see what's popular, filter by genre, and search for any anime by its title.
What it Does
Dynamic Genre Filters: The menu is created automatically from the API, so it's always up-to-date.

Search Bar: A simple search bar to find any anime by its name.

Unlimited Scrolling: The site loads the first batch of anime and then automatically fetches more as you scroll down the page.

Details on Click: If you click on an anime, a pop-up modal opens to show you the synopsis, score, and other details without you having to leave the page.

Tech Used
This is a front-end-only project built with:

HTML5

CSS3 (for all the styling, animations, and the responsive grid)

JavaScript (ES6+) (to fetch all the data, build the HTML on the fly, and handle all the clicks and scrolls)

Jikan API (v4) (the free MyAnimeList API that powers the whole site)

Font Awesome (for the star icons)

Google Fonts (for the "Poppins" font)

How to Run
No setup is needed. Just download the files and open index.html in your browser.
