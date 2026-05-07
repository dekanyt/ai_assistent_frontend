
import { createContext, useEffect, useState } from "react";
import axios from "axios";

export const UserDataContext = createContext();

const UsercontextProvider = ({ children }) => {
  const serverUrl = "http://localhost:8000";
  const [userData, setUserData] = useState(null);
  const [frontendImage, setfrontendImage] = useState(null);
  const [backendImage, setbackendImage] = useState(null);
  const [selectedImage, setselectedImage] = useState(null);

  const handelcurrentUser = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/auth/user/current`, { withCredentials: true });
      setUserData(result.data);
      console.log("User:", result.data);
    } catch (error) {
      // If user is not logged in, just set userData to null
      if (error.response?.status === 400 || error.response?.status === 401) {
        setUserData(null);
        console.log("User not logged in"); // optional log
      } else {
        console.error(error); // other errors
      }
    }
  };

  const getGemRes = async (command)=>{
      try {
        const result = await axios.post(`${serverUrl}/api/auth/user/asktoassitant`,{command},{withCredentials:true})
        return result.data
      } catch (error) {
        console.log(error)
      }
  }


  useEffect(() => {
    handelcurrentUser();
  }, []);

  const value = { serverUrl, userData, setUserData, backendImage, setbackendImage, frontendImage, setfrontendImage, selectedImage, setselectedImage, getGemRes };

  return (
    <UserDataContext.Provider value={value}>
      {children}
    </UserDataContext.Provider>
  );
};

export default UsercontextProvider;
