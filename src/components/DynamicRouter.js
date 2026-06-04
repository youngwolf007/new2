import React, { useEffect, useMemo, useRef } from "react";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { getRoutes } from "../utils/authUtils";
import { login } from "../features/Auth/authSlice";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import PageLayout from "./PageLayout";
import { components } from "../utils/componentMapper";
import { PUBLIC_ROUTES, PUBLIC_ROUTES_CONFIG } from "../routesConfig";
import NotFoundPage from "../pages/NotFoundPage";

const DynamicRouter = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth);
  const selectedRole = useSelector((state) => state.role.selectedRole);
  const hasFetchedRoutesRef = useRef(false);
  //const isReady = useSelector((state) => state.app.isReady);

  useEffect(() => {
    //console.log(user,'useeffect dynamic route case0')
    hasFetchedRoutesRef.current = false;
  }, [selectedRole]);

  useEffect(() => {
    //console.log(user,'useeffect dynamic route case1',user.currentRole , selectedRole)
    const path = location.pathname;
    const basePath = process.env.PUBLIC_URL || "";
    const relativePath = basePath && location.pathname.startsWith(basePath)
      ? location.pathname.slice(basePath.length) || "/"
      : location.pathname;
    const isPublic = PUBLIC_ROUTES.includes(relativePath);
    if (isPublic) return;
    if (!user || user === '' || user.userId == null || user.userId === '') {
      //console.log(path);
      if (relativePath !== "/logout") {
        // console.log(`Logout called from dynamicRouter due as user is ${user}`);
        // alert(`alert 1 : Logout called from dynamicRouter due as user is ${user}`);
        navigate("/logout");
      }
      return;
    } else if (
      !!user.currentRole && user.currentRole !== '' &&
      //!!selectedRole && selectedRole!=='' &&
      user.currentRole !== selectedRole &&
      !hasFetchedRoutesRef.current
    ) {
      fetchAndSyncRoutes();
    }
  }, [selectedRole, location.pathname, dispatch, navigate]);

  const fetchAndSyncRoutes = async () => {
    //console.log('fetchAndSyncRoutes case 2')

    try {
      const res = await getRoutes();
      const updatedUser = {
        ...user,
        currentRole: selectedRole || user.currentRole,
        routes: res?.routes || [],
        menu: res?.menu || [],
      };
      dispatch(login(updatedUser));
      hasFetchedRoutesRef.current = true;
    } catch (err) {
      console.error("Failed to fetch routes", err);
      // console.log(`Logout called from dynamic router due to ${err}`);
      // alert(`alert 2 : Logout called from dynamicRouter due as user is ${err}`);
      navigate("/logout");
    }
  };
  const transformRoute = useMemo(() => {
    return user?.routes?.map((route) => ({
      path: route.path,
      component: components[route.component],
    }));
  }, [user?.routes, components]);

  //console.log(PUBLIC_ROUTES,'dynamic route',transformRoute)
  return (
    <Routes>
      {PUBLIC_ROUTES.map((path) => (
        <Route
          key={path}
          exact
          path={path}
          element={PUBLIC_ROUTES_CONFIG[path]}
        ></Route>
      ))}
      <Route exact path="" Component={PageLayout}>
        {transformRoute?.map(({ path, component }, index) => (
          <Route key={index} path={path} Component={component}></Route>
        ))}
      </Route>
      <Route
        key={"notfound"}
        path="*"
        Component={NotFoundPage}
      ></Route>
    </Routes>
  );
};

export default DynamicRouter;
