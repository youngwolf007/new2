import { jwtDecode } from "jwt-decode";
import { GetMenuByRole } from "../services/common/commonService";
import { clearAccessToken, getAccessToken } from "./tokenUtils";
import { login, logout } from "../features/Auth/authSlice";
import { GetCurrentRole } from "../services/auth/authService";
import { setSelectedRole } from "../features/Auth/roleSlice";

const decodeJwt= (token)=>{
  try {
    const decoded = jwtDecode(token);

    const jti = decoded.jti || "";
    const knoxId = decoded.kid || "";
    const uid = decoded.uid || "";
    const name = decoded.name || "";
    const email = decoded.email || "";

    let roles = [];
    if (Array.isArray(decoded.role)) {
      roles = decoded.role;
    } else if (typeof decoded.role === "string") {
      roles = [decoded.role];
    }

    return { jti, knoxId, uid, name, email, roles };
  } catch (error) {
    console.error("Invalid JWT:", error);
    return { jti: "", knoxId: "",uid:"", name: "", email: "", roles: [] };
  }
}


// export const getLoginState = (accessToken) => {
//   if (accessToken != null && accessToken !== "null") {
//     const { kid, role: roles } = jwtDecode(accessToken);

//     const setUser = async (role) => {
//       const res = await GetMenuByRole();
//       if (res?.isSuccess) {
//         const UserInfo = {
//           user: kid,
//           currentRole: role,
//           roles: roles,
//           routes: res?.routes,
//           menu: res?.menu,
//         };
//         return UserInfo;
//       } else return null;
//     };

//     setUser(roles[0]);
//   }
// };

export const getLoggedinUser = async (dispatch) => {
  var accessToken = getAccessToken();
  
  if (accessToken && accessToken !== "null") {
    const { jti, knoxId, uid, name, email, roles } = decodeJwt(accessToken);
    if (!jti || jti==="" || !uid ) return null;
    let currentRole = roles[0] || null;
    try{
      currentRole = await GetCurrentRole();
    }catch(err){
      console.error("failed to fetch current role",err);
    }
    currentRole= !!currentRole ? currentRole : roles[0];
    // const res = await getRoutes();
    // if(!res)return null;
    const userInfo = {
      user: name,
      userId: Number(uid),
      knoxId: knoxId,
      currentRole: currentRole,
      roles: roles,
      routes:  [],
      menu: [],
    };
    dispatch(login(userInfo));
    //dispatch(setSelectedRole(userInfo.currentRole));
    //await new Promise(resolve=>setTimeout(resolve,5000));
    return userInfo;
  }
  return null;
};

export const clearLoggedinUser = (dispatch) => {
  dispatch(setSelectedRole({}));
  dispatch(logout());
  clearAccessToken();
  //dispatch(setAppReady(false));
};

export const getRoutes = async () => {
  try
  {
  const res = await GetMenuByRole();
  return res;
  }
  catch (err) {
     console.error("Build failed:", err.message);
  }
 
};