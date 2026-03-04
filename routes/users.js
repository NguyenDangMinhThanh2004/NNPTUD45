var express = require('express');
var router = express.Router();
let { dataRole, dataUser } = require('../utils/data2');

router.get('/', function (req, res, next) {
  let result = dataUser.filter(e => !e.isDeleted);
  res.send(result);
});

router.get('/:username', function (req, res, next) {
  let username = req.params.username;
  let result = dataUser.filter(e => e.username == username && !e.isDeleted);
  if (result.length) res.send(result[0]);
  else res.status(404).send({ message: 'USER NOT FOUND' });
});

router.post('/', function (req, res, next) {
  if (!req.body.username) return res.status(400).send({ message: 'username required' });
  let exists = dataUser.find(u => u.username == req.body.username);
  if (exists) return res.status(400).send({ message: 'username exists' });
  // attach role object
  let roleObj = dataRole.find(r => r.id == req.body.role);
  if (!roleObj) return res.status(400).send({ message: 'role id not found' });
  let newUser = {
    username: req.body.username,
    password: req.body.password || '',
    email: req.body.email || '',
    fullName: req.body.fullName || '',
    avatarUrl: req.body.avatarUrl || '',
    status: req.body.status !== undefined ? req.body.status : true,
    loginCount: req.body.loginCount || 0,
    role: { id: roleObj.id, name: roleObj.name, description: roleObj.description },
    creationAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  dataUser.push(newUser);
  res.send(newUser);
});

router.put('/:username', function (req, res, next) {
  let username = req.params.username;
  let found = dataUser.filter(e => e.username == username && !e.isDeleted);
  if (!found.length) return res.status(404).send({ message: 'USER NOT FOUND' });
  let user = found[0];
  let keys = Object.keys(req.body);
  for (const key of keys) {
    if (key === 'role') {
      let roleObj = dataRole.find(r => r.id == req.body.role);
      if (!roleObj) return res.status(400).send({ message: 'role id not found' });
      user.role = { id: roleObj.id, name: roleObj.name, description: roleObj.description };
      continue;
    }
    if (user[key] !== undefined) {
      user[key] = req.body[key];
    }
  }
  user.updatedAt = new Date().toISOString();
  res.send(user);
});

router.delete('/:username', function (req, res, next) {
  let username = req.params.username;
  let found = dataUser.filter(e => e.username == username && !e.isDeleted);
  if (!found.length) return res.status(404).send({ message: 'USER NOT FOUND' });
  let user = found[0];
  user.isDeleted = true;
  user.updatedAt = new Date().toISOString();
  res.send(user);
});

module.exports = router;
