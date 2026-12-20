const User = require('../models/User');
const { generateToken } = require('../utils/jwtUtils');

const publicUser = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

const register = async (req, res, next) => {
  try {
    const { username, email, password, role } = req.body;
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      username,
      email,
      password,
      role: role || 'mechanic',
    });

    res.status(201).json({
      ...publicUser(user),
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.isActive || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({
      ...publicUser(user),
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { username, email } = req.body;
    if (username || email) {
      const clash = await User.findOne({
        _id: { $ne: req.user._id },
        $or: [...(email ? [{ email }] : []), ...(username ? [{ username }] : [])],
      });
      if (clash) {
        return res.status(400).json({ message: 'Username or email already in use' });
      }
    }

    const user = await User.findById(req.user._id);
    if (username) user.username = username;
    if (email) user.email = email;
    await user.save();

    res.json({
      ...publicUser(user),
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

const updatePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const matches = await user.comparePassword(req.body.currentPassword);
    if (!matches) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    user.password = req.body.newPassword;
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.role) filter.role = req.query.role;
    const users = await User.find(filter).select('-password').sort({ username: 1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, updateProfile, updatePassword, getUsers };
