import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import { authService } from "../../services/authService";
import { useNavigate } from "react-router";
import { ROUTES } from "../../routes/route";
import { logout } from "../../store/authSlice";
import { selectChat } from "../../store/chatSlice";

interface UserInfoProps {
    imgUrl: string;
}

export default function UserInfo({ imgUrl }: UserInfoProps) {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const handleLogout = () => {
        authService.logout();
        dispatch(logout());
        dispatch(selectChat(null));
        navigate(ROUTES.LOGIN);
    }
    const { user } = useSelector((root: RootState) => root.auth);
    return (
        <div className="d-flex align-items-center gap-3 px-4 py-3 border"
        >
            {/* Avatar */}
            <div className="rounded-circle overflow-hidden d-flex align-items-center justify-content-center" style={{ width: 52, height: 52, backgroundColor: "#F0F3EC" }}>
                <img src={imgUrl} alt="" width={45} height={45} style={{ objectFit: "cover" }} />
            </div>

            {/* Tên + trạng thái */}
            <div className="flex-grow-1" style={{ minWidth: 0 }}>
                <div className="fw-bold fs-5 text-truncate">
                    {user}
                </div>
                <div className="d-flex align-items-center gap-2 mt-1">
                    <span className="rounded-circle d-inline-block flex-shrink-0 bg-success"
                        style={{ width: 12, height: 12, }} />
                    <span className="small">Đang hoạt động</span>
                </div>
            </div>

            {/* <button type="button" className="btn p-1 border-0 flex-shrink-0">
                <FontAwesomeIcon icon={faMoon} style={{ fontSize: "22px" }} />
            </button> */}

            {/* Logout*/}
            <button type="button" className="btn p-1 border-0 flex-shrink-0" onClick={handleLogout} >
                <FontAwesomeIcon icon={faRightFromBracket} style={{ fontSize: "22px" }} />
            </button>

        </div>
    );
}
