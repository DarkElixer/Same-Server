export const fetchWithAuth = async (endpoint, bodyData = {}, signal) => {
  const res = await fetch(endpoint, {
    method: "POST",
    signal,
    body: JSON.stringify(bodyData),
    headers: {
      "Content-type": "application/json",
    },
  });

  let data;
  try {
    data = await res.json();
  } catch (err) {
    data = { status: "fail", message: err.message };
  }

  return data;
};

export const getProfile = async () => {
  const data = await fetchWithAuth(`/profile`);
  if (data.status === "fail") throw new Error(data.message || "Failed to fetch profile");
  return data;
};

export const getAllCategories = async (type) => {
  const data = await fetchWithAuth(`/${type}/categories`);
  if (data.status === "fail" || !data.data) {
    throw new Error("Failed to fetch categories");
  }
  return data.data;
};

export const getAllCategoriesChannel = async (type, categoryId, page = 1) => {
  const data = await fetchWithAuth(`/${type}/categories/${categoryId}?page=${page}`);
  if (
    data.status === "fail" ||
    !data.data ||
    !Array.isArray(data.data.data) ||
    (data.data.data[0] && data.data.data[0].name === "")
  ) {
    throw new Error("Failed to fetch channels");
  }
  return data.data;
};
