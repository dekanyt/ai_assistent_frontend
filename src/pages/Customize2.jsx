import React, { useContext, useState } from 'react'
import { UserDataContext } from '../context/UsercontextProvider';
import axios from 'axios';
import { IoMdArrowRoundBack } from "react-icons/io";
import { useNavigate } from 'react-router-dom';

function Customize2() {
    const { userData, backendImage, selectedImage, serverUrl, setUserData } = useContext(UserDataContext);
    // Use assistantName (the assistant's name) instead of the user's own name
    const [name, setname] = useState(userData?.assistantName || "");
    const [loading , setloading] = useState(false);
    const navigate = useNavigate();
    const handelUpdateAssistant = async () => {

        try {
            let formData = new FormData;
            // Send assistantName to match backend field
            formData.append("assistantName", name);
            // If user uploaded a file, backendImage is a File object and should be sent as 'assistantImage'
            if (backendImage && backendImage instanceof File) {
                formData.append("assistantImage", backendImage);
            } else {
                // If user picked one of the provided images, selectedImage may be an imported asset path
                // or a local blob. Send it as imageUrl unless it's the special 'input' placeholder.
                let urlToSend = "";
                if (selectedImage && selectedImage !== "input") {
                    urlToSend = selectedImage.toString();
                }
                formData.append("imageUrl", urlToSend);
            }

            // Debug: log FormData entries (non-files as text) so we can inspect payload before request
            for (const pair of formData.entries()) {
                if (pair[1] instanceof File) {
                    console.log("FormData file field:", pair[0], pair[1].name, pair[1].size);
                } else {
                    console.log("FormData field:", pair[0], pair[1]);
                }
            }

            const result = await axios.post(
                `${serverUrl}/api/auth/user/update`,
                formData,
                { withCredentials: true } // send cookies automatically
            ); console.log(result);
            setUserData(result.data);
            // Navigate to home which is guarded by assistantImage+assistantName
            navigate("/");
        } catch (error) {
            // Log full axios response data (if available) to surface backend error.message
            console.log(error);
            if (error.response) {
                console.error('Server response data:', error.response.data);
            }
        }
    }
    return (
        <div className=' relative w-full h-[100vh] bg-gradient-to-t from-black to-[#030352] flex justify-center items-center flex-col p-[20px]'>
           <IoMdArrowRoundBack onClick={()=>{ navigate("/customize") }} className='cursor-pointer absolute top-[30px] left-[30px] text-white w-[25px] h-[25px]'/>
            <h1 className='text-white text-[30px] mb-[40px] text-center'>Enter Your <span className="text-blue-200">Assistant Name</span></h1>
            <input
                type="text"
                placeholder="Eg.Shifra"
                className="w-full max-w-[600px] h-[60px] outline-none border-2 border-white bg-transparent text-white placeholder-gray-300 px-[20px] py-[10px] rounded-full text-[18px]"
                required
                onChange={(e) => { setname(e.target.value) }}
                value={name}
            />
            {name.length && <button className="cursor-pointer mt-[30px] min-w-[300px] bg-white h-[60px] rounded-full text-black font-semibold text-[19px]" disabled={loading} onClick={() => {
                handelUpdateAssistant()
            }}> {!loading ?"Finally Create Your Assistant" : "Loading...." } </button>
            }


        </div>
    )
}

export default Customize2