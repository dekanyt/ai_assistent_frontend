import Card from "../card/Card";
import { LuImagePlus } from "react-icons/lu";
import image1 from "../assets/image1.jpg";
import image2 from "../assets/image2.jpg";
import image3 from "../assets/image3.jpg";
import image4 from "../assets/image4.jpg";
import image5 from "../assets/image5.jpg";
import image6 from "../assets/image6.jpg";
import image7 from "../assets/image7.jpg";
import { useContext, useRef, useState } from "react";
import { UserDataContext } from "../context/UsercontextProvider";
import { useNavigate } from "react-router-dom";
import { IoMdArrowRoundBack } from "react-icons/io";

function Customize() {

    const {serverUrl, userData, setUserData, backendImage, setbackendImage, frontendImage, setfrontendImage, selectedImage, setselectedImage} = useContext(UserDataContext);
    const navigate = useNavigate();
   

    const inputImage = useRef();

    const handelImage = (e)=>{
        const file = e.target.files[0]
        setbackendImage(file)
        setfrontendImage(URL.createObjectURL(file))
    }

    return (
        <div className="relative w-full h-[100vh] bg-gradient-to-t from-black to-[#030352] flex justify-center items-center flex-col p-[20px]">
            <IoMdArrowRoundBack onClick={()=>{ navigate("/") }} className='cursor-pointer absolute top-[30px] left-[30px] text-white w-[25px] h-[25px]'/>
            <h1 className="text-white text-[30px] mb-[40px] text-center">Select you <span className="text-blue-200">Assistance Image</span></h1>
            <div className="w-full max-w-[90%] sm:max-w-[80%] md:max-w-[60%] lg:max-w-[90%] 
                      flex flex-wrap justify-center gap-4 lg:grid lg:grid-cols-4 lg:gap-2">

                <Card image={image1} />
                <Card image={image2} />
                <Card image={image3} />
                <Card image={image4} />
                <Card image={image5} />
                <Card image={image6} />
                <Card image={image7} />

                {/* Add Image Button */}
                <div className={`w-full h-[160px] sm:h-[180px] md:h-[200px] lg:h-[250px] 
                        bg-[#07074d] border-2 border-[#0000ffb6] rounded-2xl 
                        overflow-hidden hover:shadow-2xl hover:shadow-blue-950 
                        cursor-pointer hover:border-4 hover:border-white flex items-center justify-center ${selectedImage === "input" ? "border-4 border-white shadow-2xl shadow-blue-950" : ""}`}
                         onClick={()=>{
                            inputImage.current.click()
                            setselectedImage("input")
                         }}>
                            {!frontendImage && <LuImagePlus className="text-white w-[25px] h-[25px]" />
}                           {frontendImage && <img src={frontendImage} className="h-full object-cover"/>}
                </div>
                <input type="file" accept="image/*" ref={inputImage} hidden  onChange={handelImage}/>
            </div>
            {selectedImage && <button onClick={()=>navigate("/customize2")} className="cursor-pointer mt-[30px] min-w-[150px] bg-white h-[60px] rounded-full text-black font-semibold text-[19px]"> Next</button>
}

        </div>
    );
}

export default Customize;

