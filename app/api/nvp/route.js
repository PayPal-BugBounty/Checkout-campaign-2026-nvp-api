export async function POST(request) {
  try {
    const body = await request.json();
    const { endpoint, params } = body;

    if (!endpoint || !params) {
      return Response.json(
        { error: "Missing endpoint or params" },
        { status: 400 }
      );
    }

    // Build NVP query string
    const nvpString = Object.entries(params)
      .filter(([_, v]) => v !== "" && v !== undefined && v !== null)
      .map(
        ([k, v]) =>
          `${encodeURIComponent(k)}=${encodeURIComponent(v)}`
      )
      .join("&");

    const startTime = Date.now();

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: nvpString,
    });

    const elapsed = Date.now() - startTime;
    const responseText = await response.text();

    // Parse NVP response
    const parsedResponse = {};
    responseText.split("&").forEach((pair) => {
      const [key, ...valueParts] = pair.split("=");
      if (key) {
        parsedResponse[decodeURIComponent(key)] = decodeURIComponent(
          valueParts.join("=")
        );
      }
    });

    // Build debug info
    const debugInfo = {
      request: {
        method: "POST",
        url: endpoint,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: nvpString,
        bodyDecoded: Object.fromEntries(
          nvpString.split("&").map((p) => {
            const [k, ...v] = p.split("=");
            return [decodeURIComponent(k), decodeURIComponent(v.join("="))];
          })
        ),
      },
      response: {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        body: responseText,
        bodyParsed: parsedResponse,
      },
      timing: {
        elapsed_ms: elapsed,
      },
    };

    return Response.json({
      success: parsedResponse.ACK === "Success" || parsedResponse.ACK === "SuccessWithWarning",
      ack: parsedResponse.ACK,
      parsed: parsedResponse,
      debug: debugInfo,
    });
  } catch (err) {
    return Response.json(
      {
        error: err.message,
        stack: err.stack,
      },
      { status: 500 }
    );
  }
}
