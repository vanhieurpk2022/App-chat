import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";
import { Link } from "react-router";
import { ROUTES } from "../../routes/route";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import { authService } from "../../services/authService";
import { registerStarted, resetStatus, setStatus } from "../../store/authSlice";

export default function RegisterForm() {
    const [userName, setUserName] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [passwordConfirm, setPasswordConfirm] = useState<string>("");
    const [showPass, setShowPass] = useState(false);
    const [showPassConfirm, setShowPassConfirm] = useState(false);
    const [errorPage, setErrorPage] = useState<string>("");
    const { wsStatus } = useSelector((s: RootState) => s.chat);
    const { status, isRegisterSuccess, error } = useSelector((s: RootState) => s.auth);

    const dispatch = useDispatch();
    const handleRegister = () => {
        if (!userName || !password || !passwordConfirm) {
            setErrorPage("Vui lòng nhập đầy đủ thông tin");
            return;
        }
        if (password !== passwordConfirm) {
            setErrorPage("Mật khẩu không khớp!");
            return;
        }
        dispatch(registerStarted());
        authService.register({ user: userName, pass: password })
    }

    const handleChange =
        (setter: (v: string) => void) =>
            (e: React.ChangeEvent<HTMLInputElement>) => {
                setter(e.target.value);
                setErrorPage("");
                if (!error) dispatch(setStatus());
            };


    return <>
        <div className="container vh-100 d-flex justify-content-center flex-column align-items-center mt-auto">
            <div className="p-3" style={{ width: "100%", maxWidth: "400px" }}>
                <div>

                    <div className="d-flex flex-row">
                        <h3>Bắt đầu cùng </h3>
                        <h1 className="text-primary">QMess</h1>
                    </div>

                    <span className="small opacity-75">Chỉ cần tên người dùng và mật khẩu.</span>
                </div>

                <div className="mb-4 mt-3">
                    <label className="form-label fw-semibold mb-2" style={{ fontSize: 13 }}>
                        Tên người dùng
                    </label>
                    <input value={userName} onChange={handleChange(setUserName)} type="text" className="form-control rounded-3 py-2 px-3" placeholder="Nhập tên tài khoản" autoComplete="current-password" style={{ fontSize: 16 }} />
                </div>
                <div className="mb-4">
                    <label className="form-label fw-semibold mb-2" style={{ fontSize: 13 }}>
                        Mật khẩu
                    </label>
                    <div className="position-relative">
                        <input value={password} onChange={handleChange(setPassword)} type={showPass ? "text" : "password"} className="form-control rounded-3 py-2 px-3" placeholder="Nhập mật khẩu" autoComplete="current-password" style={{ fontSize: 16 }} />
                        {showPass ?
                            <FontAwesomeIcon className="position-absolute top-50 end-0 translate-middle-y me-3" icon={faEyeSlash} onClick={() => setShowPass((prev) => !prev)} />
                            :
                            <FontAwesomeIcon className="position-absolute top-50 end-0 translate-middle-y me-3" icon={faEye} onClick={() => setShowPass((prev) => !prev)} />
                        }
                    </div>
                </div>
                <div className="mb-4">
                    <label className="form-label fw-semibold mb-2" style={{ fontSize: 13 }}>
                        Xác nhận mật khẩu
                    </label>
                    <div className="position-relative">
                        <input value={passwordConfirm} onChange={handleChange(setPasswordConfirm)} type={showPassConfirm ? "text" : "password"} className="form-control rounded-3 py-2 px-3" placeholder="Nhập xác nhận mật khẩu" autoComplete="current-password" style={{ fontSize: 16 }} />
                        {showPassConfirm ?
                            <FontAwesomeIcon className="position-absolute top-50 end-0 translate-middle-y me-3" icon={faEyeSlash} onClick={() => setShowPassConfirm((prev) => !prev)} />
                            :
                            <FontAwesomeIcon className="position-absolute top-50 end-0 translate-middle-y me-3" icon={faEye} onClick={() => setShowPassConfirm((prev) => !prev)} />
                        }
                    </div>
                </div>
                <div className="text-center small text-danger mb-2 ">
                    {wsStatus === "error" || wsStatus === "disconnected"
                        ? "Đã có lỗi xảy ra, vui lòng thử lại."
                        : status === "error"
                            ? error
                            : errorPage}
                </div>
                {isRegisterSuccess && <div className="text-center small text-success mb-2 ">
                    Đăng kí thành công
                </div>}

                <div className="mt-2" style={{ height: "50px" }}>
                    <button className="btn btn-primary w-100 h-100 fw-semibold" disabled={status === "loading"} onClick={handleRegister}>
                        {status === "loading" && (
                            <span
                                className="spinner-border spinner-border-sm text-light"
                                role="status"
                                aria-hidden="true"
                            />
                        )} Đăng ký
                    </button>
                </div>
                <div className="text-center mt-2">Đã có tài khoản? <Link to={ROUTES.LOGIN} onClick={() => dispatch(resetStatus())} className="text-decoration-none">Đăng nhập</Link></div>
            </div >

        </div >
    </>
}