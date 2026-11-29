import React from 'react';

const Avatar = ({ user, size = 100 }) => {
  const getInitials = (name) => {
    if (!name) return '';
    const nameParts = name.split(' ');
    if (nameParts.length > 1) {
      return `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase();
    }
    return name[0].toUpperCase();
  };

  const initials = getInitials(user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.username);

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        backgroundColor: user.avatarColor || '#607d8b',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontSize: `${size / 2.5}px`,
        fontWeight: 'bold',
        overflow: 'hidden',
      }}
    >
      {user.profilePictureUrl ? (
        <img
          src={user.profilePictureUrl}
          alt="Profile"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
};

export default Avatar;
