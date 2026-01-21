const express = require('express');
const router = express.Router();
const supabase = require('../src/db');

// Получить все проекты
router.get('/', async (req, res) => {
    const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    res.json(data || []);
});

// Создать проект
router.post('/', async (req, res) => {
    const { name } = req.body;
    const { data, error } = await supabase.from('projects').insert([{ name, current_stage: 'Проектировщик', status: 'В работе' }]).select();
    res.json(data ? data[0] : {error});
});

// ПЕРЕКЛЮЧЕНИЕ ЭТАПА
router.patch('/next-stage/:id', async (req, res) => {
    const stages = ['Проектировщик', 'Дизайнер', 'Разработчик', 'Тестировщик', 'Завершено'];
    const { current_stage } = req.body;
    let nextIdx = stages.indexOf(current_stage) + 1;
    const nextStage = stages[nextIdx] || 'Завершено';
    
    const updateData = { current_stage: nextStage };
    if (nextStage === 'Завершено') {
        updateData.status = 'Завершен';
        updateData.end_date = new Date();
    }

    const { data } = await supabase.from('projects').update(updateData).eq('id', req.params.id).select();
    res.json(data[0]);
});

// ЗАМОРОЗКА / РАЗМОРОЗКА
router.patch('/status/:id', async (req, res) => {
    const { status } = req.body;
    const { data } = await supabase.from('projects').update({ status }).eq('id', req.params.id).select();
    res.json(data[0]);
});

// УДАЛЕНИЕ
router.delete('/:id', async (req, res) => {
    await supabase.from('projects').delete().eq('id', req.params.id);
    res.json({ message: "OK" });
});

module.exports = router;