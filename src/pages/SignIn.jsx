import { FaRegEye } from "react-icons/fa6";
import { FaRegEyeSlash } from "react-icons/fa6";
import bg from "../assets/AuthBG.png"
import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { UserDataContext } from "../context/UsercontextProvider";

const SignIn = () => {

  const [showPass, setshowPass] = useState(false);
  const { serverUrl, userData, setUserData } = useContext(UserDataContext)
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, seterror] = useState("");
  const [loading , setloading] = useState(false);

  const handelSignIn = async (e) => {
    e.preventDefault();
    seterror("");
    setloading(true);
    try {
      let result = await axios.post(
        `${serverUrl}/api/auth/signin`,
        { email, password: pass },
        { withCredentials: true, timeout: 10000 }
      );
      setUserData(result.data);
      if (result.status === 200) {
        navigate("/"); // or "/dashboard"
      }
      setloading(false);
    } catch (error) {
      setUserData(null);
      seterror(error?.response?.data?.message || "Something went wrong. Please try again.");
      setloading(false);
    }
  };


  return (
    <div className='w-full h-[100vh] bg-cover flex justify-center items-center' style={{ backgroundImage: `url(${bg})` }}>

      <form onSubmit={handelSignIn} className="w-[90%] h-[600px] max-w-[500px] bg-[#00000050] backdrop-blur-md shadow-lg shadow-black flex flex-col items-center justify-center
          gap-[20px] px-[20px] " >
        <h1 className="text-white text-[30px] font-semibold mb-[30px]">Sign in to  <span className="text-blue-400">Virtual Assitance</span></h1>


        <input
          type="email"
          placeholder="Email@gmail.com"
          className="w-full h-[60px] outline-none border-2 border-white bg-transparent text-white placeholder-gray-300 px-[20px] py-[10px] rounded-full text-[18px]"
          required
          onChange={(e) => setEmail(e.target.value)}
          value={email}
          autoComplete="username" // ← add this
        />

        <div className="w-full h-[60px] border-2 border-white rounded-full  text-[18px] bg-transparent text-white relative">

          <input
            type={showPass ? "text" : "password"}
            placeholder="Enter Your Password"
            className="w-full h-[60px] outline-none border-2 border-white bg-transparent text-white placeholder-gray-300 px-[20px] py-[10px] rounded-full text-[18px]"
            required
            onChange={(e) => setPass(e.target.value)}
            value={pass}
            autoComplete="new-password"   // use "current-password" if it's a login form
          />

          {!showPass && <FaRegEye onClick={() => { setshowPass(!showPass) }} className="absolute top-[18px] right-[20px] w-[25px] h-[25px] text-white cursor-pointer" />}

          {showPass && <FaRegEyeSlash onClick={() => { setshowPass(!showPass) }} className="absolute top-[18px] right-[20px] w-[25px] h-[25px] text-white cursor-pointer" />}

        </div>

        {err && <p className="text-[17px] text-red-500">*{err}</p>}

        <button className=" mt-[30px] min-w-[150px] bg-white h-[60px] rounded-full text-black font-semibold text-[19px]" disabled={loading}>{loading ? "Loading" : "Sign In"}</button>

        <p onClick={() => navigate("/signup")} className="text-white text-[18px] cursor-pointer">Want to create a new Account ? <span className="text-blue-400"> Sign up</span></p>

      </form>

    </div>
  )
}

export default SignIn
