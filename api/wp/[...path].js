export default async function handler(req, res) {
  const { path = [] } = req.query;
  const segments = Array.isArray(path) ? path : [path];
  const upstreamPath = segments.join("/");
  const queryIndex = req.url.indexOf("?");
  const queryString = queryIndex >= 0 ? req.url.slice(queryIndex) : "";
  const upstreamUrl = `http://doctar.42web.io/${upstreamPath}${queryString}`;

  try {
    const response = await fetch(upstreamUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    const contentType = response.headers.get("content-type");
    const body = await response.text();

    if (contentType) {
      res.setHeader("content-type", contentType);
    }

    const total = response.headers.get("x-wp-total");
    const totalPages = response.headers.get("x-wp-totalpages");

    if (total) {
      res.setHeader("x-wp-total", total);
    }

    if (totalPages) {
      res.setHeader("x-wp-totalpages", totalPages);
    }

    res.setHeader("access-control-allow-origin", "*");
    res.status(response.status).send(body);
  } catch (error) {
    res.status(502).json({
      message: error instanceof Error ? error.message : "Failed to reach WordPress upstream.",
    });
  }
}
