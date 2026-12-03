const express = require('express');
const router = express.Router();
const { Op, Sequelize } = require('sequelize');
const protect = require('../middleware/authMiddleware');
const User = require('../models/User');
const ChatMessage = require('../models/ChatMessage');
const PatientDoctorLink = require('../models/PatientDoctorLink');
const Appointment = require('../models/Appointment');
const DoctorConsultationLog = require('../models/DoctorConsultationLog');
const {
  normalizeEmail,
  resolveDoctorUser,
  resolvePatientUser,
  upsertPatientDoctorLink,
  buildChatRoomId,
  isDoctorLinkedToPatient
} = require('../utils/patientDoctorLink');

router.use(protect);

/**
 * Parse doctorId / patientKey hints if roomId follows `chat-<doctorId>-<patientKey>`.
 */
function parseRoomHints(roomId) {
  if (!roomId || typeof roomId !== 'string') return {};
  const match = roomId.match(/^chat-([^-]+(?:-[^-]+)*?)-(\d+|[^@]+@[^@]+\.[^@]+)$/);
  if (!match) return {};
  const [, docHint, patHint] = match;
  if (patHint.includes('@')) {
    return { doctorHint: docHint, patientEmailHint: patHint.toLowerCase() };
  }
  return { doctorHint: docHint, patientIdHint: patHint };
}

/**
 * Resolve doctor and patient identities for a chat request and verify participant authorization.
 */
async function resolveAndAuthorizeChat(req, params) {
  const role = req.user.role;
  if (!['patient', 'doctor', 'master_admin'].includes(role)) {
    return { authorized: false, status: 403, error: 'Forbidden. Only patients, doctors, or master admin may access chat.' };
  }

  const roomIdParam = params.roomId
    ? String(params.roomId).trim()
    : (params.conversationId ? String(params.conversationId).trim() : null);
  const hints = parseRoomHints(roomIdParam);

  let doctorId = params.doctorId ? String(params.doctorId).trim() : hints.doctorHint || null;
  let doctorName = params.doctorName ? String(params.doctorName).trim() : null;
  let doctorEmail = params.doctorEmail ? normalizeEmail(params.doctorEmail) : null;
  let patientId = params.patientId ? String(params.patientId).trim() : hints.patientIdHint || null;
  let patientEmail = params.patientEmail ? normalizeEmail(params.patientEmail) : hints.patientEmailHint || null;
  let patientName = params.patientName ? String(params.patientName).trim() : null;

  // If roomId already has messages, inspect its metadata as fallback
  let existingRoomMsg = null;
  if (roomIdParam) {
    existingRoomMsg = await ChatMessage.findOne({
      where: { roomId: roomIdParam },
      order: [['createdAt', 'DESC']]
    });
    if (existingRoomMsg) {
      doctorId = doctorId || existingRoomMsg.doctorId;
      doctorName = doctorName || existingRoomMsg.doctorName;
      doctorEmail = doctorEmail || existingRoomMsg.doctorEmail;
      patientId = patientId || existingRoomMsg.patientId;
      patientEmail = patientEmail || existingRoomMsg.patientEmail;
      patientName = patientName || existingRoomMsg.patientName;
    }
  }

  if (role === 'patient') {
    const reqEmail = normalizeEmail(req.user.email);
    const reqId = String(req.user.id);
    const matchesDisplayId = patientId && patientId.toUpperCase() === `MV-PT-${reqId}`.toUpperCase();

    if (patientId && /^\d+$/.test(patientId) && patientId !== reqId) {
      return { authorized: false, status: 403, error: 'Forbidden. Cannot access another patient’s chat.' };
    }
    if (patientId && !matchesDisplayId && patientId !== reqId && patientEmail && reqEmail && patientEmail !== reqEmail) {
      return { authorized: false, status: 403, error: 'Forbidden. Cannot access another patient’s chat.' };
    }
    if (patientEmail && reqEmail && patientEmail !== reqEmail) {
      return { authorized: false, status: 403, error: 'Forbidden. Cannot access another patient’s chat.' };
    }
    if (existingRoomMsg) {
      const msgPid = existingRoomMsg.patientId ? String(existingRoomMsg.patientId) : null;
      const msgPemail = existingRoomMsg.patientEmail ? normalizeEmail(existingRoomMsg.patientEmail) : null;
      if ((msgPid && msgPid !== reqId) || (msgPemail && reqEmail && msgPemail !== reqEmail)) {
        return { authorized: false, status: 403, error: 'Forbidden. You are not a participant in this room.' };
      }
    }

    patientId = reqId;
    patientEmail = reqEmail;
    patientName = patientName || req.user.name;

    const docUser = await resolveDoctorUser({ doctorId, doctorName, doctorEmail });
    if (docUser) {
      doctorId = docUser.doctorId || String(docUser.id);
      doctorName = docUser.name;
      doctorEmail = normalizeEmail(docUser.email);
    }

    const canonicalRoomId =
      doctorId && (patientId || patientEmail)
        ? buildChatRoomId({ doctorId, patientId, patientEmail })
        : roomIdParam || buildChatRoomId({ doctorId: doctorName || 'doc', patientId, patientEmail });

    return {
      authorized: true,
      roomId: canonicalRoomId,
      altRoomId: roomIdParam && roomIdParam !== canonicalRoomId ? roomIdParam : null,
      patientId,
      patientEmail,
      patientName,
      doctorId,
      doctorUserId: docUser ? docUser.id : null,
      doctorName,
      doctorEmail,
      docUser
    };
  }

  if (role === 'doctor') {
    const docUser = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password', 'emailOtpHash', 'phoneOtpHash'] }
    });
    const doc = {
      id: String(req.user.id),
      doctorId: (docUser && docUser.doctorId) || req.user.doctorId || `DOC-${req.user.id}`,
      email: normalizeEmail((docUser && docUser.email) || req.user.email),
      name: (docUser && docUser.name) || req.user.name || 'Doctor'
    };

    // Reject if doctor tries to read another doctor's room
    if (
      doctorId &&
      doctorId !== doc.doctorId &&
      doctorId !== doc.id
    ) {
      return { authorized: false, status: 403, error: 'Forbidden. Cannot access another doctor’s chat.' };
    }
    if (existingRoomMsg && existingRoomMsg.doctorId) {
      if (existingRoomMsg.doctorId !== doc.doctorId && existingRoomMsg.doctorId !== doc.id) {
        return { authorized: false, status: 403, error: 'Forbidden. You are not a participant in this room.' };
      }
    }

    const patUser = await resolvePatientUser({ patientId, patientEmail });
    if (patUser) {
      patientId = String(patUser.id);
      patientEmail = normalizeEmail(patUser.email);
      patientName = patientName || patUser.name;
    }

    const linkCheck = await isDoctorLinkedToPatient(doc, { patientId, patientEmail });
    const hasRoomParticipation = Boolean(
      existingRoomMsg &&
        (existingRoomMsg.doctorId === doc.doctorId ||
          existingRoomMsg.doctorId === doc.id ||
          existingRoomMsg.doctorEmail === doc.email)
    );

    if (!linkCheck.linked && !hasRoomParticipation) {
      return {
        authorized: false,
        status: 403,
        error: 'Forbidden. Doctor must be linked with this patient via an appointment or link to access chat.'
      };
    }

    const canonicalRoomId =
      buildChatRoomId({ doctorId: doc.doctorId, patientId, patientEmail }) || roomIdParam;

    return {
      authorized: true,
      roomId: canonicalRoomId,
      altRoomId: roomIdParam && roomIdParam !== canonicalRoomId ? roomIdParam : null,
      patientId,
      patientEmail,
      patientName,
      doctorId: doc.doctorId,
      doctorUserId: Number(doc.id),
      doctorName: doc.name,
      doctorEmail: doc.email,
      docUser
    };
  }

  // master_admin
  const docUser = await resolveDoctorUser({ doctorId, doctorName, doctorEmail });
  const patUser = await resolvePatientUser({ patientId, patientEmail });
  const resolvedDoctorId = (docUser && (docUser.doctorId || String(docUser.id))) || doctorId;
  const resolvedPatientId = (patUser && String(patUser.id)) || patientId;
  const resolvedPatientEmail = (patUser && normalizeEmail(patUser.email)) || patientEmail;
  const resolvedRoomId =
    roomIdParam ||
    buildChatRoomId({
      doctorId: resolvedDoctorId || 'doc',
      patientId: resolvedPatientId,
      patientEmail: resolvedPatientEmail
    });

  return {
    authorized: true,
    roomId: resolvedRoomId,
    patientId: resolvedPatientId,
    patientEmail: resolvedPatientEmail,
    patientName: patientName || (patUser && patUser.name) || null,
    doctorId: resolvedDoctorId,
    doctorUserId: docUser ? docUser.id : null,
    doctorName: doctorName || (docUser && docUser.name) || null,
    doctorEmail: doctorEmail || (docUser && normalizeEmail(docUser.email)) || null,
    docUser
  };
}

/**
 * GET /api/chat/conversations
 * Returns connected Patient-Doctor conversation summaries for the logged-in patient or doctor,
 * with unread message count and latest message preview.
 */
router.get('/conversations', async (req, res) => {
  try {
    const role = req.user.role;
    if (!['patient', 'doctor', 'master_admin'].includes(role)) {
      return res.status(403).json({ error: 'Forbidden.' });
    }

    if (role === 'patient') {
      const pid = String(req.user.id);
      const pemail = normalizeEmail(req.user.email);
      const patFilters = [{ patientId: pid }];
      if (pemail) {
        patFilters.push(Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('patientEmail')), pemail));
      }

      const [links, appointments, consults, messages] = await Promise.all([
        PatientDoctorLink.findAll({ where: { [Op.or]: patFilters }, order: [['updatedAt', 'DESC']] }),
        Appointment.findAll({ where: { [Op.or]: patFilters }, order: [['date', 'DESC']] }),
        DoctorConsultationLog.findAll({ where: { [Op.or]: patFilters }, order: [['createdAt', 'DESC']] }),
        ChatMessage.findAll({ where: { [Op.or]: patFilters }, order: [['createdAt', 'DESC']] })
      ]);

      const docMap = new Map();
      const upsertDocEntry = (dId, dName, dEmail, hId, lastApptId) => {
        const key = dId ? `id:${dId}` : `name:${String(dName || '').toLowerCase()}`;
        if (!key || key === 'name:') return;
        if (!docMap.has(key)) {
          docMap.set(key, {
            doctorId: dId || null,
            doctorUserId: null,
            doctorName: dName || 'Doctor',
            doctorEmail: dEmail ? normalizeEmail(dEmail) : null,
            hospitalId: hId || null,
            lastAppointmentId: lastApptId || null,
            specialty: null,
            hospitalName: null
          });
        }
        const cur = docMap.get(key);
        if (!cur.doctorId && dId) cur.doctorId = dId;
        if ((!cur.doctorName || cur.doctorName === 'Doctor') && dName) cur.doctorName = dName;
        if (!cur.doctorEmail && dEmail) cur.doctorEmail = normalizeEmail(dEmail);
        if (!cur.hospitalId && hId) cur.hospitalId = hId;
        if (!cur.lastAppointmentId && lastApptId) cur.lastAppointmentId = lastApptId;
      };

      for (const l of links) upsertDocEntry(l.doctorId, l.doctorName, null, l.hospitalId, l.lastAppointmentId);
      for (const a of appointments) upsertDocEntry(a.doctorId, a.doctorName, null, a.hospitalId || a.clinicId, String(a.id));
      for (const c of consults) upsertDocEntry(c.doctorId, c.doctorName, c.doctorEmail, c.hospitalId, c.appointmentId);
      for (const m of messages) upsertDocEntry(m.doctorId, m.doctorName, m.doctorEmail, null, m.appointmentId);

      // Enrich doctor profiles
      const docIds = Array.from(docMap.values()).map((d) => d.doctorId).filter(Boolean);
      const docUsers =
        docIds.length > 0
          ? await User.findAll({
              where: {
                role: 'doctor',
                [Op.or]: [
                  { doctorId: { [Op.in]: docIds } },
                  { id: { [Op.in]: docIds.filter((x) => /^\d+$/.test(x)).map(Number) } }
                ]
              },
              attributes: ['id', 'doctorId', 'name', 'email', 'specialty', 'hospitalId', 'hospitalName', 'clinicId']
            })
          : [];

      const docUserMap = new Map();
      for (const u of docUsers) {
        if (u.doctorId) docUserMap.set(u.doctorId, u);
        docUserMap.set(String(u.id), u);
      }

      const conversations = [];
      for (const entry of docMap.values()) {
        const du = entry.doctorId ? docUserMap.get(entry.doctorId) : null;
        const canonicalDocId = (du && (du.doctorId || String(du.id))) || entry.doctorId;
        const canonicalRoomId = buildChatRoomId({
          doctorId: canonicalDocId || entry.doctorName,
          patientId: pid,
          patientEmail: pemail
        });

        const threadMsgs = messages.filter(
          (m) =>
            m.roomId === canonicalRoomId ||
            (canonicalDocId && m.doctorId === canonicalDocId) ||
            (entry.doctorId && m.doctorId === entry.doctorId)
        );
        const latestMsg = threadMsgs[0] || null;
        const unreadCount = threadMsgs.filter((m) => m.senderRole === 'doctor' && !m.readAt).length;

        conversations.push({
          roomId: (latestMsg && latestMsg.roomId) || canonicalRoomId,
          doctorId: canonicalDocId,
          doctorUserId: du ? du.id : entry.doctorUserId,
          doctorName: (du && du.name) || entry.doctorName,
          doctorEmail: (du && normalizeEmail(du.email)) || entry.doctorEmail,
          specialty: (du && du.specialty) || 'General Medicine',
          hospitalId: (du && du.hospitalId) || entry.hospitalId,
          hospitalName: (du && du.hospitalName) || null,
          patientId: pid,
          patientEmail: pemail,
          patientName: req.user.name,
          lastAppointmentId: entry.lastAppointmentId,
          unreadCount,
          lastMessage: latestMsg
            ? {
                id: latestMsg.id,
                content: latestMsg.content,
                messageType: latestMsg.messageType,
                attachmentName: latestMsg.attachmentName,
                senderRole: latestMsg.senderRole,
                createdAt: latestMsg.createdAt
              }
            : null,
          updatedAt: latestMsg ? latestMsg.createdAt : null
        });
      }

      conversations.sort((a, b) => {
        const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
        const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
        return tb - ta;
      });

      return res.json({ conversations });
    }

    if (role === 'doctor') {
      const docUser = await User.findByPk(req.user.id, {
        attributes: { exclude: ['password', 'emailOtpHash', 'phoneOtpHash'] }
      });
      const docId = (docUser && docUser.doctorId) || req.user.doctorId || `DOC-${req.user.id}`;
      const docUserIdStr = String(req.user.id);
      const docEmail = normalizeEmail((docUser && docUser.email) || req.user.email);
      const docName = (docUser && docUser.name) || req.user.name;

      const docFilters = [{ doctorId: docId }, { doctorId: docUserIdStr }];
      if (docName) docFilters.push({ doctorName: docName });

      const [links, appointments, consults, messages] = await Promise.all([
        PatientDoctorLink.findAll({
          where: { [Op.or]: [...docFilters, { doctorUserId: req.user.id }] },
          order: [['updatedAt', 'DESC']]
        }),
        Appointment.findAll({ where: { [Op.or]: docFilters }, order: [['date', 'DESC']] }),
        DoctorConsultationLog.findAll({
          where: { [Op.or]: [...docFilters, ...(docEmail ? [{ doctorEmail: docEmail }] : [])] },
          order: [['createdAt', 'DESC']]
        }),
        ChatMessage.findAll({
          where: { [Op.or]: [...docFilters, ...(docEmail ? [{ doctorEmail: docEmail }] : [])] },
          order: [['createdAt', 'DESC']]
        })
      ]);

      const patMap = new Map();
      const upsertPatEntry = (pId, pEmail, pName, pPhone, lastApptId) => {
        const normEmail = normalizeEmail(pEmail);
        const key = normEmail ? `email:${normEmail}` : pId ? `id:${String(pId)}` : null;
        if (!key) return;
        if (!patMap.has(key)) {
          patMap.set(key, {
            patientId: pId ? String(pId) : null,
            patientEmail: normEmail,
            patientName: pName || 'Patient',
            patientPhone: pPhone || null,
            lastAppointmentId: lastApptId || null
          });
        }
        const cur = patMap.get(key);
        if (!cur.patientId && pId) cur.patientId = String(pId);
        if (!cur.patientEmail && normEmail) cur.patientEmail = normEmail;
        if ((!cur.patientName || cur.patientName === 'Patient') && pName) cur.patientName = pName;
        if (!cur.patientPhone && pPhone) cur.patientPhone = pPhone;
        if (!cur.lastAppointmentId && lastApptId) cur.lastAppointmentId = lastApptId;
      };

      for (const l of links) upsertPatEntry(l.patientId, l.patientEmail, l.patientName, null, l.lastAppointmentId);
      for (const a of appointments) upsertPatEntry(a.patientId, a.patientEmail, a.patientName, a.patientPhone, String(a.id));
      for (const c of consults) upsertPatEntry(c.patientId, c.patientEmail, c.patientName, c.patientPhone, c.appointmentId);
      for (const m of messages) upsertPatEntry(m.patientId, m.patientEmail, m.patientName, null, m.appointmentId);

      // Enrich and canonicalize against Users table
      const pIds = Array.from(patMap.values()).map((p) => p.patientId).filter((x) => x && /^\d+$/.test(x)).map(Number);
      const pEmails = Array.from(patMap.values()).map((p) => p.patientEmail).filter(Boolean);
      const userFilters = [];
      if (pIds.length > 0) userFilters.push({ id: { [Op.in]: pIds } });
      if (pEmails.length > 0) {
        userFilters.push(Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('email')), { [Op.in]: pEmails }));
      }
      const patUsers =
        userFilters.length > 0
          ? await User.findAll({
              where: { [Op.or]: userFilters },
              attributes: ['id', 'name', 'email', 'phone', 'age', 'gender', 'bloodGroup']
            })
          : [];

      const byId = new Map();
      const byEmail = new Map();
      for (const u of patUsers) {
        byId.set(String(u.id), u);
        if (u.email) byEmail.set(normalizeEmail(u.email), u);
      }

      const canonicalMap = new Map();
      for (const entry of patMap.values()) {
        const pu =
          (entry.patientId && byId.get(entry.patientId)) ||
          (entry.patientEmail && byEmail.get(entry.patientEmail)) ||
          null;
        const cId = pu ? String(pu.id) : entry.patientId;
        const cEmail = pu ? normalizeEmail(pu.email) : entry.patientEmail;
        const cKey = pu ? `user:${pu.id}` : cEmail ? `email:${cEmail}` : `id:${cId}`;
        if (!canonicalMap.has(cKey)) {
          canonicalMap.set(cKey, {
            patientId: cId,
            patientEmail: cEmail,
            patientName: (pu && pu.name) || entry.patientName,
            patientPhone: (pu && pu.phone) || entry.patientPhone,
            age: (pu && pu.age) || null,
            gender: (pu && pu.gender) || null,
            bloodGroup: (pu && pu.bloodGroup) || null,
            lastAppointmentId: entry.lastAppointmentId
          });
        }
      }

      const conversations = [];
      for (const pat of canonicalMap.values()) {
        const canonicalRoomId = buildChatRoomId({
          doctorId: docId,
          patientId: pat.patientId,
          patientEmail: pat.patientEmail
        });
        const threadMsgs = messages.filter(
          (m) =>
            m.roomId === canonicalRoomId ||
            (pat.patientId && m.patientId === pat.patientId) ||
            (pat.patientEmail && m.patientEmail && normalizeEmail(m.patientEmail) === pat.patientEmail)
        );
        const latestMsg = threadMsgs[0] || null;
        const unreadCount = threadMsgs.filter((m) => m.senderRole === 'patient' && !m.readAt).length;

        conversations.push({
          roomId: (latestMsg && latestMsg.roomId) || canonicalRoomId,
          doctorId: docId,
          doctorName: docName,
          doctorEmail: docEmail,
          patientId: pat.patientId,
          patientEmail: pat.patientEmail,
          patientName: pat.patientName,
          patientPhone: pat.patientPhone,
          age: pat.age,
          gender: pat.gender,
          bloodGroup: pat.bloodGroup,
          lastAppointmentId: pat.lastAppointmentId,
          unreadCount,
          lastMessage: latestMsg
            ? {
                id: latestMsg.id,
                content: latestMsg.content,
                messageType: latestMsg.messageType,
                attachmentName: latestMsg.attachmentName,
                senderRole: latestMsg.senderRole,
                createdAt: latestMsg.createdAt
              }
            : null,
          updatedAt: latestMsg ? latestMsg.createdAt : null
        });
      }

      conversations.sort((a, b) => {
        const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
        const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
        return tb - ta;
      });

      return res.json({ conversations });
    }

    // master_admin: return all active links/threads
    const links = await PatientDoctorLink.findAll({ order: [['updatedAt', 'DESC']] });
    const conversations = [];
    for (const l of links) {
      const rId = buildChatRoomId({ doctorId: l.doctorId, patientId: l.patientId, patientEmail: l.patientEmail });
      const latestMsg = await ChatMessage.findOne({ where: { roomId: rId }, order: [['createdAt', 'DESC']] });
      conversations.push({
        roomId: rId,
        doctorId: l.doctorId,
        doctorName: l.doctorName,
        patientId: l.patientId,
        patientEmail: l.patientEmail,
        patientName: l.patientName,
        unreadCount: 0,
        lastMessage: latestMsg || null,
        updatedAt: latestMsg ? latestMsg.createdAt : l.updatedAt
      });
    }
    res.json({ conversations });
  } catch (err) {
    console.error('GET /api/chat/conversations error:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * Shared handler for GET /api/chat and GET /api/chat/messages
 */
async function getChatMessagesHandler(req, res) {
  try {
    const auth = await resolveAndAuthorizeChat(req, req.query || {});
    if (!auth.authorized) {
      return res.status(auth.status).json({ error: auth.error });
    }

    const whereOr = [{ roomId: auth.roomId }];
    if (auth.altRoomId) whereOr.push({ roomId: auth.altRoomId });

    // Match all messages across linked doctor+patient regardless of legacy client roomId
    if (auth.doctorId && (auth.patientId || auth.patientEmail)) {
      const patMatch = [];
      if (auth.patientId) patMatch.push({ patientId: auth.patientId });
      if (auth.patientEmail) {
        patMatch.push(Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('patientEmail')), auth.patientEmail));
      }
      whereOr.push({
        [Op.and]: [{ doctorId: auth.doctorId }, { [Op.or]: patMatch }]
      });
    }

    const messages = await ChatMessage.findAll({
      where: { [Op.or]: whereOr },
      order: [['createdAt', 'ASC'], ['id', 'ASC']]
    });

    res.json({
      roomId: auth.roomId,
      doctorId: auth.doctorId,
      doctorName: auth.doctorName,
      patientId: auth.patientId,
      patientEmail: auth.patientEmail,
      patientName: auth.patientName,
      messages
    });
  } catch (err) {
    console.error('GET /api/chat/messages error:', err);
    res.status(500).json({ error: err.message });
  }
}

/**
 * Shared handler for POST /api/chat and POST /api/chat/messages
 */
async function postChatMessageHandler(req, res) {
  try {
    const {
      roomId,
      conversationId,
      appointmentId,
      patientId,
      patientEmail,
      patientName,
      doctorId,
      doctorEmail,
      doctorName,
      messageType,
      content,
      text,
      message,
      attachmentUrl,
      attachmentName,
      attachmentMime,
      attachmentMeta,
      reportData
    } = req.body;

    const effectiveContent = String(
      content !== undefined && content !== null
        ? content
        : (text !== undefined && text !== null ? text : (message !== undefined && message !== null ? message : ''))
    );
    const effectiveMeta = attachmentMeta || reportData || (attachmentMime ? { mimeType: attachmentMime } : null);

    if (!effectiveContent.trim() && !attachmentUrl && !effectiveMeta) {
      return res.status(400).json({ error: 'Message text/content or attachment is required.' });
    }

    const auth = await resolveAndAuthorizeChat(req, {
      roomId: roomId || conversationId,
      conversationId,
      patientId,
      patientEmail,
      patientName,
      doctorId,
      doctorEmail,
      doctorName
    });

    if (!auth.authorized) {
      return res.status(auth.status).json({ error: auth.error });
    }

    if (!auth.doctorId && !auth.doctorName) {
      return res.status(400).json({ error: 'doctorId or doctorName (or valid roomId) is required.' });
    }

    const senderRole = req.user.role === 'doctor' ? 'doctor' : 'patient';
    const allowedTypes = ['text', 'image', 'report', 'prescription'];
    const normalizedType = allowedTypes.includes(String(messageType || 'text').toLowerCase())
      ? String(messageType || 'text').toLowerCase()
      : 'text';

    const savedMessage = await ChatMessage.create({
      roomId: auth.roomId,
      appointmentId: appointmentId ? String(appointmentId) : null,
      patientId: auth.patientId,
      patientEmail: auth.patientEmail,
      patientName: auth.patientName || 'Patient',
      doctorId: auth.doctorId,
      doctorEmail: auth.doctorEmail,
      doctorName: auth.doctorName || 'Doctor',
      senderRole,
      senderId: String(req.user.id),
      senderName: req.user.name || (senderRole === 'doctor' ? auth.doctorName : auth.patientName),
      messageType: normalizedType,
      content: effectiveContent,
      attachmentUrl: attachmentUrl || null,
      attachmentName: attachmentName || (reportData?.name || reportData?.title) || null,
      attachmentMeta: effectiveMeta
    });

    // Auto-link PatientDoctorLink if needed
    if (auth.doctorId && (auth.patientId || auth.patientEmail)) {
      await upsertPatientDoctorLink({
        patientId: auth.patientId,
        patientEmail: auth.patientEmail,
        patientName: auth.patientName,
        doctorId: auth.doctorId,
        doctorUserId: auth.doctorUserId,
        doctorName: auth.doctorName,
        lastAppointmentId: appointmentId ? String(appointmentId) : null
      });
    }

    const io = req.app && req.app.get('io');
    if (io) {
      io.to(auth.roomId).emit('chat:message', savedMessage);
      io.to(auth.roomId).emit('chat-message', savedMessage);

      if (senderRole === 'patient') {
        const docRooms = [];
        if (auth.doctorId) docRooms.push(`doctor-${auth.doctorId}`);
        if (auth.doctorUserId) docRooms.push(`doctor-${auth.doctorUserId}`);
        for (const dr of docRooms) {
          io.to(dr).emit('chat:message', savedMessage);
          io.to(dr).emit('chat-message', savedMessage);
          io.to(dr).emit('doctor:notification', {
            type: 'chat:message',
            title: `New message from ${savedMessage.senderName}`,
            message: savedMessage.content || `Sent ${normalizedType}`,
            roomId: auth.roomId,
            chatMessage: savedMessage,
            timestamp: new Date().toISOString()
          });
        }
      } else {
        const patRooms = [];
        if (auth.patientId) patRooms.push(`user-${auth.patientId}`);
        if (auth.patientEmail) patRooms.push(`user-${auth.patientEmail}`);
        for (const pr of patRooms) {
          io.to(pr).emit('chat:message', savedMessage);
          io.to(pr).emit('chat-message', savedMessage);
          io.to(pr).emit('patient:notification', {
            type: 'chat:message',
            title: `New message from ${savedMessage.senderName}`,
            message: savedMessage.content || `Sent ${normalizedType}`,
            roomId: auth.roomId,
            chatMessage: savedMessage,
            timestamp: new Date().toISOString()
          });
        }
      }
    }

    res.status(201).json({
      message: 'Message sent.',
      chatMessage: savedMessage,
      data: savedMessage
    });
  } catch (err) {
    console.error('POST /api/chat/messages error:', err);
    res.status(500).json({ error: err.message });
  }
}

router.get('/', getChatMessagesHandler);
router.get('/messages', getChatMessagesHandler);
router.post('/', postChatMessageHandler);
router.post('/messages', postChatMessageHandler);

/**
 * PUT /api/chat/read
 * Marks unread messages from the other party in `roomId` as read and emits `chat:read`.
 */
router.put('/read', async (req, res) => {
  try {
    const auth = await resolveAndAuthorizeChat(req, req.body || req.query || {});
    if (!auth.authorized) {
      return res.status(auth.status).json({ error: auth.error });
    }

    const otherRole = req.user.role === 'doctor' ? 'patient' : 'doctor';
    const readAt = new Date();

    const whereOr = [{ roomId: auth.roomId }];
    if (auth.altRoomId) whereOr.push({ roomId: auth.altRoomId });
    if (auth.doctorId && (auth.patientId || auth.patientEmail)) {
      const patMatch = [];
      if (auth.patientId) patMatch.push({ patientId: auth.patientId });
      if (auth.patientEmail) {
        patMatch.push(Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('patientEmail')), auth.patientEmail));
      }
      whereOr.push({ [Op.and]: [{ doctorId: auth.doctorId }, { [Op.or]: patMatch }] });
    }

    const [updatedCount] = await ChatMessage.update(
      { readAt },
      {
        where: {
          [Op.or]: whereOr,
          senderRole: otherRole,
          readAt: null
        }
      }
    );

    const payload = {
      roomId: auth.roomId,
      readByRole: req.user.role,
      readById: String(req.user.id),
      readAt: readAt.toISOString(),
      updatedCount
    };

    const io = req.app && req.app.get('io');
    if (io) {
      io.to(auth.roomId).emit('chat:read', payload);
      if (req.user.role === 'patient' && auth.doctorId) {
        io.to(`doctor-${auth.doctorId}`).emit('chat:read', payload);
      } else if (req.user.role === 'doctor') {
        if (auth.patientId) io.to(`user-${auth.patientId}`).emit('chat:read', payload);
        if (auth.patientEmail) io.to(`user-${auth.patientEmail}`).emit('chat:read', payload);
      }
    }

    res.json({ success: true, ...payload });
  } catch (err) {
    console.error('PUT /api/chat/read error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
