import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from './config';

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(false);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const token = sessionStorage.getItem('token');

  // Toggle notif-open class on document.body for CSS blurring on page content
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('notif-open');
    } else {
      document.body.classList.remove('notif-open');
    }
    return () => {
      document.body.classList.remove('notif-open');
    };
  }, [isOpen]);

  // Load notifications from backend
  const fetchNotifications = async () => {
    try {
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch(`${API_BASE}/notifications`, { headers });
      const data = await res.json();
      if (Array.isArray(data)) {
        setNotifications(data);
        
        // Check unread status
        const lastRead = sessionStorage.getItem('lastReadNotifTime') || '1970-01-01T00:00:00.000Z';
        const hasUnread = data.some(n => new Date(n.createdAt) > new Date(lastRead));
        setUnread(hasUnread);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll notifications every 30 seconds for real-time updates
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [token]);

  // Handle opening dropdown
  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen && notifications.length > 0) {
      // Clear unread indicator by updating last read time to latest notification time
      const latestTime = notifications[0].createdAt;
      sessionStorage.setItem('lastReadNotifTime', latestTime);
      setUnread(false);
    }
  };

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotifClick = (notif) => {
    setIsOpen(false);
    if (notif.referenceId) {
      navigate(`/item/${notif.referenceId}`);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'new_post':
        return 'fa-solid fa-circle-plus';
      case 'new_comment':
        return 'fa-solid fa-comment-dots';
      case 'item_found':
        return 'fa-solid fa-handshake';
      default:
        return 'fa-solid fa-bell';
    }
  };

  const getBorderColor = (type) => {
    switch (type) {
      case 'new_post':
        return '#3B82F6'; // Blue strip
      case 'new_comment':
        return '#10B981'; // Green strip
      case 'item_found':
        return '#F59E0B'; // Amber/Gold strip
      default:
        return '#090924';
    }
  };

  return (
    <div className="notif-bell-container" ref={dropdownRef}>
      <style>{`
        .notif-bell-container {
          position: relative;
          display: inline-block;
          z-index: 1000;
        }
        .notif-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background-color: rgba(9, 9, 36, 0.15);
          z-index: 999;
          cursor: default;
        }
        
        /* Blur effect on the page content when notifications are open */
        body.notif-open #root > div > :nth-child(n+2),
        body.notif-open #root > :nth-child(n+2) {
          filter: blur(5px);
          pointer-events: none;
          transition: filter 0.25s ease;
        }
        
        .notif-bell-btn {
          background: transparent;
          border: none;
          cursor: pointer;
          position: relative;
          padding: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgb(255, 212, 59);
          transition: transform 0.2s;
          z-index: 1001;
        }
        .notif-bell-btn:hover {
          transform: scale(1.1);
        }
        .notif-badge-dot {
          position: absolute;
          top: 6px;
          right: 6px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: #ef4444;
          border: 1px solid #111827;
        }
        .notif-dropdown {
          position: absolute;
          top: 45px;
          right: 0;
          width: 340px;
          background-color: #ffffff;
          border: 1px solid rgba(9, 9, 36, 0.15);
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(9, 9, 36, 0.15);
          z-index: 1001;
          overflow: hidden;
          font-family: inherit;
        }
        .notif-dropdown-header {
          padding: 14px 16px;
          border-bottom: 1px solid rgba(9, 9, 36, 0.1);
          font-weight: 700;
          color: #090924;
          font-size: 14px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background-color: #ffffff;
        }
        .notif-list {
          max-height: 320px;
          overflow-y: auto;
          padding: 8px 0;
          background-color: #ffffff;
        }
        .notif-list::-webkit-scrollbar {
          width: 6px;
        }
        .notif-list::-webkit-scrollbar-thumb {
          background-color: rgba(9, 9, 36, 0.15);
          border-radius: 3px;
        }
        .notif-item {
          padding: 12px 14px;
          margin: 6px 12px;
          background-color: #f3f7ff;
          border-radius: 8px;
          display: flex;
          gap: 12px;
          cursor: pointer;
          transition: background-color 0.2s, transform 0.15s;
          box-shadow: 0 1px 3px rgba(9, 9, 36, 0.05);
        }
        .notif-item:hover {
          background-color: #e5efff;
          transform: translateY(-1px);
        }
        .notif-item-icon {
          flex-shrink: 0;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background-color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 1px 2px rgba(9, 9, 36, 0.08);
          font-size: 14px;
        }
        .notif-item-content {
          flex-grow: 1;
        }
        .notif-item-text {
          font-size: 12.5px;
          color: #090924;
          font-weight: 600;
          margin: 0 0 4px 0;
          line-height: 1.4;
          text-align: left;
        }
        .notif-item-time {
          font-size: 10.5px;
          color: rgba(9, 9, 36, 0.6);
          display: block;
          text-align: left;
        }
        .notif-empty {
          padding: 32px 16px;
          text-align: center;
          color: rgba(9, 9, 36, 0.5);
          font-size: 13px;
        }
      `}</style>
      
      {isOpen && <div className="notif-backdrop" onClick={handleToggle} />}

      <button className="notif-bell-btn" onClick={handleToggle}>
        <i className="fa-regular fa-bell fa-xl"></i>
        {unread && <span className="notif-badge-dot"></span>}
      </button>

      {isOpen && (
        <div className="notif-dropdown">
          <div className="notif-dropdown-header">
            <span>Notifications</span>
            <span style={{ fontSize: '11px', color: 'rgba(9, 9, 36, 0.6)', fontWeight: 'normal' }}>System Alerts</span>
          </div>
          <div className="notif-list">
            {notifications.length > 0 ? (
              notifications.map((n) => (
                <div 
                  key={n._id} 
                  className="notif-item" 
                  style={{ borderLeft: `4px solid ${getBorderColor(n.type)}` }}
                  onClick={() => handleNotifClick(n)}
                >
                  <div className="notif-item-icon" style={{ color: getBorderColor(n.type) }}>
                    <i className={getIcon(n.type)}></i>
                  </div>
                  <div className="notif-item-content">
                    <p className="notif-item-text">{n.message}</p>
                    <span className="notif-item-time">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {new Date(n.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="notif-empty">
                <i className="fa-regular fa-bell-slash" style={{ fontSize: '24px', marginBottom: '8px', display: 'block', opacity: 0.5 }}></i>
                No notifications yet.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
