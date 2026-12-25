import PropTypes from "prop-types";
import { Wifi, WifiOff } from "lucide-react";

const NetworkStatus = ({ isOnline, wasOffline }) => {
  if (isOnline && !wasOffline) return null;

  return (
    <div
      className={`network-banner ${isOnline ? "is-restored" : "is-offline"}`}
      role="status"
    >
      {isOnline ? (
        <Wifi size={16} aria-hidden="true" />
      ) : (
        <WifiOff size={16} aria-hidden="true" />
      )}
      <span>{isOnline ? "网络已恢复" : "网络已断开"}</span>
    </div>
  );
};

NetworkStatus.propTypes = {
  isOnline: PropTypes.bool.isRequired,
  wasOffline: PropTypes.bool.isRequired,
};

export default NetworkStatus;
