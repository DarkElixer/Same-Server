export async function loader() {
  // Fire-and-forget: warming the server session is not a render dependency, so
  // don't make every homepage navigation wait on a round trip.
  fetch("/authenticate").catch((err) => {
    console.error("[Home loader] Session warm error:", err);
  });
}
