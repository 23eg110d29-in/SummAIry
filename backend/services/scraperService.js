const axios = require('axios');
const cheerio = require('cheerio');
const { JSDOM } = require('jsdom');
const { Readability } = require('@mozilla/readability');
const { SCRAPE_MAX_CHARS } = require('../config/aiLimits');

const REMOVE_SELECTORS = [
  'script',
  'style',
  'noscript',
  'iframe',
  'svg',
  'nav',
  'footer',
  'header',
  'aside',
  'form',
  'menu',
  '.ad',
  '.ads',
  '.advertisement',
  '.advert',
  '.banner',
  '.cookie',
  '.popup',
  '.modal',
  '.sidebar',
  '.navigation',
  '.navbar',
  '.menu',
  '.social',
  '.share',
  '.comments',
  '#comments',
  '#navigation',
  '#footer',
  '#header',
  '#sidebar',
  '[role="navigation"]',
  '[role="banner"]',
  '[role="complementary"]',
];

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.5',
};

/**
 * Extract article body with Mozilla Readability (main content only).
 */
const extractWithReadability = (html, url) => {
  try {
    const dom = new JSDOM(html, { url });
    const reader = new Readability(dom.window.document);
    const article = reader.parse();

    if (!article || !article.textContent?.trim()) {
      return null;
    }

    return {
      title: (article.title || '').trim(),
      content: article.textContent.replace(/\s+/g, ' ').trim(),
    };
  } catch (error) {
    console.warn('Readability extraction failed:', error.message);
    return null;
  }
};

/**
 * Cheerio fallback when Readability cannot parse the page.
 */
const extractWithCheerio = (html) => {
  const $ = cheerio.load(html);

  REMOVE_SELECTORS.forEach((sel) => $(sel).remove());

  let title =
    $('meta[property="og:title"]').attr('content') ||
    $('title').text().trim() ||
    $('h1').first().text().trim() ||
    'Scraped Webpage';

  const parts = [];
  const roots = $('article, main, [role="main"], .post-content, .entry-content, .article-content, #content, .content');

  if (roots.length > 0) {
    roots.find('p, h1, h2, h3, h4, li').each((_, el) => {
      const t = $(el).text().trim();
      if (t.length > 20) parts.push(t);
    });
  }

  if (parts.length === 0) {
    $('body').find('p, h1, h2, h3, h4, li').each((_, el) => {
      const t = $(el).text().trim();
      if (t.length > 20) parts.push(t);
    });
  }

  const content = parts.join('\n\n').replace(/\s+/g, ' ').trim();

  return { title: title.trim(), content };
};

/**
 * Scrape URL → title + article text (max SCRAPE_MAX_CHARS for Groq safety).
 */
const scrapeUrl = async (url) => {
  try {
    const response = await axios.get(url, {
      headers: BROWSER_HEADERS,
      timeout: 15000,
      maxContentLength: 5 * 1024 * 1024,
      responseType: 'text',
    });

    const html = response.data;
    if (!html || typeof html !== 'string') {
      throw new Error('Page returned no readable HTML content.');
    }

    let extracted = extractWithReadability(html, url);
    if (!extracted?.content) {
      extracted = extractWithCheerio(html);
    }

    let { title, content } = extracted;

    if (!content || content.length < 50) {
      throw new Error(
        'Could not extract meaningful article content. The page may require JavaScript or has little text.'
      );
    }

    if (title.length > 100) {
      title = `${title.substring(0, 97)}...`;
    }

    const wasTruncated = content.length > SCRAPE_MAX_CHARS;
    const cleanText = content.slice(0, SCRAPE_MAX_CHARS);

    if (wasTruncated) {
      console.log(
        `[scraper] Article trimmed ${content.length} → ${SCRAPE_MAX_CHARS} chars for token limits`
      );
    }

    return {
      title,
      content: cleanText,
      scrapedLength: content.length,
      wasTruncated,
    };
  } catch (error) {
    console.error(`Scraping failed for ${url}:`, error.message);
    throw new Error(`Failed to scrape webpage: ${error.message}`);
  }
};

module.exports = { scrapeUrl, extractWithReadability, extractWithCheerio };
