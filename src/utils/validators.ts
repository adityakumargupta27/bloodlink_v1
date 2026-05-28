export const emailRule = {
  required: "Email is required",
  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email" },
};

export const passwordRule = {
  required: "Password is required",
  minLength: { value: 6, message: "Min 6 characters" },
};

export const phoneRule = {
  required: "Phone is required",
  pattern: { value: /^[0-9+\-\s]{7,15}$/, message: "Invalid phone" },
};

export const required = (label: string) => ({ required: `${label} is required` });
