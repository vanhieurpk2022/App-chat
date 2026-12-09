import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";
import { Link } from "react-router";
import { ROUTES } from "../../routes/route";

export default function LoginForm() {
    const [userName, setUserName] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [showPass, setShowPass] = useState(false);
    const [error, setError] = useState<string>("");
    return <>
        <div className="container vh-100 d-flex justify-content-center flex-column align-items-center mt-auto">
            <div className="p-3" style={{ width: "100%", maxWidth: "400px" }}>
                <div>
                    <h1 className="text-primary">QMess</h1>
                    <h3>Chào mừng quay trở lại</h3>
                    <span className="small opacity-75">Đăng nhập bằng tên người dùng để tiếp tục trò chuyện</span>
                </div>

                <div className="mb-4 mt-3">
                    <label className="form-label fw-semibold mb-2" style={{ fontSize: 13 }}>
                        Tên người dùng
                    </label>
                    <input value={userName} onChange={(e) => setUserName(e.target.value)} type="password" className="form-control rounded-3 py-2 px-3" placeholder="Nhập tên tài khoản" autoComplete="current-password" style={{ fontSize: 16 }} />
                </div>
                <div className="mb-4">
                    <label className="form-label fw-semibold mb-2" style={{ fontSize: 13 }}>
                        Mật khẩu
                    </label>
                    <div className="position-relative">
                        <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPass ? "text" : "password"} className="form-control rounded-3 py-2 px-3" placeholder="Nhập mật khẩu" autoComplete="current-password" style={{ fontSize: 16 }} />
                        {showPass ?
                            <FontAwesomeIcon className="position-absolute top-50 end-0 translate-middle-y me-3" icon={faEyeSlash} onClick={() => setShowPass((prev) => !prev)} />
                            :
                            <FontAwesomeIcon className="position-absolute top-50 end-0 translate-middle-y me-3" icon={faEye} onClick={() => setShowPass((prev) => !prev)} />
                        }
                    </div>
                </div>
                <div className="text-center small text-danger mb-2 ">{error}</div>

                <div className="mt-2" style={{ height: "50px" }}>
                    <button className="btn btn-primary w-100 h-100 fw-semibold">
                        Đăng nhập
                    </button>
                </div>
                <div className="text-center mt-2">Chưa có tài khoản? <Link to={ROUTES.REGISTER} className="text-decoration-none">Đăng kí</Link></div>
            </div >

        </div >
    </>
}