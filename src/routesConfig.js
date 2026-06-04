import LoginRedirectPage from "./pages/LoginRedirectPage";
import LogoutPage from "./pages/LogoutPage";
import CandidateLogin from  "./pages/CandidateLogin"
import UnautherisedPage from "./pages/UnautherisedPage";
import LoginPage from "./pages/LoginPage";
import ResetPasswordForm from "./components/Login/ResetPasswordForm";
import { AccessDenied } from "./pages/AccessDenied";


export const PUBLIC_ROUTES_CONFIG = {
    '/login' : <LoginRedirectPage/>,
    '/loginpage' : <LoginPage/>,
    '/logout' : <LogoutPage/>,
    '/unautherised' : <UnautherisedPage/>,
    '/resetPassword' : <ResetPasswordForm/>,
    '/accessDenied': <AccessDenied/>,
    '/candidate' : <CandidateLogin/>
};
export const PUBLIC_ROUTES = Object.keys(PUBLIC_ROUTES_CONFIG);