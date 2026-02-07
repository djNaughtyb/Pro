const User = require('./models/User');

exports.checkTenantAccess = async (req, res, next) => {
  const tenantId = req.headers['x-tenant-id'];
  const userId = req.user?.id;

  if (!tenantId || !userId) {
    return res.status(403).json({ error: 'Tenant ID required' });
  }

  const user = await User.findById(userId);
  if (!user || !user.tenants.includes(tenantId)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  req.tenant = tenantId;
  next();
};
