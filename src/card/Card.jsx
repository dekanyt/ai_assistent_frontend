import { useContext } from "react";
import { UserDataContext } from "../context/UsercontextProvider";

function Card({ image }) {
  const { serverUrl, userData, setUserData, backendImage, setbackendImage, frontendImage, setfrontendImage, selectedImage, setselectedImage } = useContext(UserDataContext);
  return (
    <div className={`w-full h-[160px] sm:h-[180px] md:h-[150px] lg:h-[250px] 
                    bg-[#07074d] border-2 border-[#0000ffb6] 
                    rounded-2xl overflow-hidden hover:shadow-2xl hover:shadow-blue-950 
                    cursor-pointer hover:border-4 hover:border-white ${selectedImage === image ? "border-4 border-white shadow-2xl shadow-blue-950" : ""}
`} onClick={() => {
  setselectedImage(image)
  setbackendImage(null)
  setfrontendImage(null)
}}>
      <img src={image} className="w-full h-full object-cover" />
    </div>
  );
}

export default Card;


