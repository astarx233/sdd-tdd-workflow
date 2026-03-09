  const marker = `<!-- prd-spec-${$('Code in JavaScript').first().json.title.split(':')?.[1]} -->`;
  const output = [];

  for (const item of $input.all()) {
    let raw = item.json;
    if (Array.isArray(raw)) raw = raw[0];

    let content =
      raw?.choices?.[0]?.message?.content ??
      raw?.message?.content ??
      raw?.output_text ??
      raw?.text ??
      '';

    content = String(content).trim();

    if ((content.startsWith('[') || content.startsWith('{')) && content.includes('"choices"')) {
      try {
        let parsed = JSON.parse(content);
        if (Array.isArray(parsed)) parsed = parsed[0];
        content = parsed?.choices?.[0]?.message?.content || content;
      } catch {}
    }

    content = content
      .replace(/^```(?:markdown|md)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    output.push({
      ...item.json,
      prCommentBody: `${marker}\n${content}`
    });
  }

  return output;