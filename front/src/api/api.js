// import axios from "axios";
// import { setCredentials } from "../store/reducers/authReducer";
// import { logout } from "../store/actions/authAction";

// let injectedStore;
// export const injectStore = (_store) => {
//   injectedStore = _store;
// };

// const api = axios.create({
//   baseURL: process.env.REACT_APP_URL,
//   withCredentials: true,
// });

// // request interceptor
// api.interceptors.request.use((config) => {
//   const token = injectedStore?.getState().auth.accessToken;
//   if (token) config.headers.Authorization = `Bearer ${token}`;
//   return config;
// });

// // response interceptor
// api.interceptors.response.use(
//   (res) => res,
//   async (err) => {
//     const original = err.config;

//     // إذا الـ access token انتهى
//     if (err.response?.status === 403 && !original._retry) {
//       original._retry = true;

//       try {
//         const refreshRes = await api.get("/auth/refresh");

//         const newToken = refreshRes.data.accessToken;

//         injectedStore?.dispatch(setCredentials({ accessToken: newToken }));

//         original.headers.Authorization = `Bearer ${newToken}`;

//         return api(original); // rerun original
//       } catch (refreshErr) {
//         // refresh token انتهى → logout
//         await injectedStore?.dispatch(logout());
//         return Promise.reject(refreshErr);
//       }
//     }

//     return Promise.reject(err);
//   }
// );

// export default api;
