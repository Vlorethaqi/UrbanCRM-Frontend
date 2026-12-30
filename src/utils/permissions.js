export const hasPermission = (user, moduleName, action = 'view') => {
    if (['ADMIN', 'SUPER_ADMIN'].includes(user?.role)) {
        return true;
    }

    if (user?.role !== 'EMPLOYEE') {
        return false;
    }

    return Boolean(user.permissions?.[moduleName]?.includes(action));
};
