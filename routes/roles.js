var express = require('express');
var router = express.Router();
let { dataRole, dataUser } = require('../utils/data2');

function genRoleId() {
  let nums = dataRole.map(r => {
    let m = String(r.id).match(/(\d+)$/);
    return m ? Number(m[1]) : 0;
  });
  let max = nums.length ? Math.max(...nums) : 0;
  return 'r' + (max + 1);
}

router.get('/', function (req, res, next) {
  let result = dataRole.filter(e => !e.isDeleted);
  res.send(result);
});

router.get('/:id', function (req, res, next) {
  let id = req.params.id;
  let result = dataRole.filter(e => e.id == id && !e.isDeleted);
  if (result.length) res.send(result[0]);
  else res.status(404).send({ message: 'ID NOT FOUND' });
});

router.post('/', function (req, res, next) {
  let newRole = {
    id: genRoleId(),
    name: req.body.name,
    description: req.body.description,
    creationAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  dataRole.push(newRole);
  res.send(newRole);
});

router.put('/:id', function (req, res, next) {
  let id = req.params.id;
  let found = dataRole.filter(e => e.id == id && !e.isDeleted);
  if (!found.length) return res.status(404).send({ message: 'ID NOT FOUND' });
  let role = found[0];
  let keys = Object.keys(req.body);
  for (const key of keys) {
    if (key === 'name' || key === 'description') role[key] = req.body[key];
  }
  role.updatedAt = new Date().toISOString();
  res.send(role);
});

router.delete('/:id', function (req, res, next) {
  let id = req.params.id;
  let found = dataRole.filter(e => e.id == id && !e.isDeleted);
  if (!found.length) return res.status(404).send({ message: 'ID NOT FOUND' });
  let role = found[0];
  role.isDeleted = true;
  role.updatedAt = new Date().toISOString();
  res.send(role);
});

// GET all users for a role: /roles/:id/users
router.get('/:id/users', function (req, res, next) {
  let id = req.params.id;
  let users = dataUser.filter(u => !u.isDeleted && u.role && u.role.id == id);
  res.send(users);
});

module.exports = router;
