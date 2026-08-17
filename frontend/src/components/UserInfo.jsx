import PropTypes from "prop-types";

const UserInfo = ({ user, handleLogout }) => {
  const capitalizeFirstName = (name) => {
    if (!name) return "";
    return name.charAt(0).toUpperCase() + name.slice(1);
  };


  return (
    <div className="user-info">
      <div className="user-details">
        <i className="fas fa-user user-icon"></i>
        <span className="username">{capitalizeFirstName(user.username)}</span>
      </div>
      <button onClick={handleLogout} className="logout-btn">
        Logout
      </button>
    </div>
  );
};

UserInfo.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
  }).isRequired,
  handleLogout: PropTypes.func.isRequired,
};

export default UserInfo;
