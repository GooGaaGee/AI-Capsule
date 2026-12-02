
const API_URL = "/api";

// Reusable API request function
async function request(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
    }

    return data;
}

// Capsule APIs
export const capsuleAPI = {
    getAll: () => request("/capsules"),

    getOne: (id) => request(`/capsules/${id}`),

    create: (data) => request("/capsules", {
        method: "POST",
        body: JSON.stringify(data)
    }),

    update: (id, data) => request(`/capsules/${id}`, {
        method: "PUT",
        body: JSON.stringify(data)
    }),

    delete: (id) => request(`/capsules/${id}`, {
        method: "DELETE"
    })
};

// Category APIs
export const categoryAPI = {
    getAll: () => request("/categories"),

    create: (name) => request("/categories", {
        method: "POST",
        body: JSON.stringify({ name })
    }),

    delete: (id) => request(`/categories/${id}`, {
        method: "DELETE"
    })
};

export const authAPI = {
    getMe: () => request("/auth/me"),
    logout: () => request("/auth/logout", {
        method: "POST"
    })
};
