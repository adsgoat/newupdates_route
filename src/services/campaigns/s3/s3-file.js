export async function fetchS3File(existingUrl, token) {
  const fileUrl = new URL("https://app.vyaktimetrics.com/creatives/userfiles/s3");
  fileUrl.searchParams.set("s3Url", existingUrl);

  return fetch(fileUrl, {
    headers: {
      Authorization: token,
    },
    cache: "no-store",
  });
}