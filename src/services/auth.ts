import api from "./api";

interface LoginResponse {
  token: string;
}

export const login = async (
  email: string,
  password: string,
): Promise<string> => {
  const res = await api.post<LoginResponse>("/dr/login", {
    email,
    password,
  });

  console.log(res.data.token);

  return "Hello world";
};
