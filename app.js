// 数据存储
let projects = [];
let currentUser = { name: '管理员', role: 'admin' };
let currentProjectId = null;
let currentProcessIndex = null;

// 装修标准流程
const standardProcesses = [
    '前期设计', '主体拆改', '水电改造', '木工工程', '泥瓦工程',
    '油漆工程', '厨卫吊顶', '橱柜安装', '木门安装', '地板安装',
    '铺贴壁纸', '开关插座安装', '灯具安装', '五金洁具安装',
    '窗帘杆安装', '拓荒保洁', '家具进场', '家电安装', '软装配饰', '竣工验收'
];

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    loadProjects();
    renderProjects();
    
    document.getElementById('createProjectForm').addEventListener('submit', createProject);
    document.getElementById('processForm').addEventListener('submit', saveProcess);
    document.getElementById('photoUpload').addEventListener('change', handlePhotoUpload);
    
    // 监听成本输入变化
    ['laborCost', 'otherCost'].forEach(id => {
        document.getElementById(id).addEventListener('input', calculateTotalCost);
    });
});

// 标签页切换
function showTab(tabName) {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    if (tabName === 'projects') {
        document.querySelectorAll('.tab')[0].classList.add('active');
        document.getElementById('projects-tab').classList.add('active');
    } else if (tabName === 'create') {
        document.querySelectorAll('.tab')[1].classList.add('active');
        document.getElementById('create-tab').classList.add('active');
    } else if (tabName === 'detail') {
        document.getElementById('detail-tab').classList.add('active');
    }
}

// 创建项目
function createProject(e) {
    e.preventDefault();
    
    const project = {
        id: Date.now(),
        name: document.getElementById('projectName').value,
        address: document.getElementById('projectAddress').value,
        owner: document.getElementById('ownerName').value,
        phone: document.getElementById('ownerPhone').value,
        budget: parseFloat(document.getElementById('projectBudget').value),
        startDate: document.getElementById('startDate').value,
        endDate: document.getElementById('endDate').value,
        creator: currentUser.name,
        createdAt: new Date().toISOString(),
        status: '进行中',
        processes: standardProcesses.map(name => ({
            name: name,
            responsible: '',
            budget: 0,
            startDate: '',
            endDate: '',
            status: '未开始',
            materials: [],
            photos: [],
            laborCost: 0,
            otherCost: 0,
            actualCost: 0
        }))
    };
    
    projects.push(project);
    saveProjects();
    renderProjects();
    
    document.getElementById('createProjectForm').reset();
    alert('项目创建成功！');
    showTab('projects');
}

// 渲染项目列表
function renderProjects() {
    const container = document.getElementById('projectList');
    
    if (projects.length === 0) {
        container.innerHTML = '<p style="text-align:center;color:#999;padding:50px;">暂无项目，请创建新项目</p>';
        return;
    }
    
    container.innerHTML = projects.map(project => {
        const completedProcesses = project.processes.filter(p => p.status === '已完成').length;
        const progress = Math.round((completedProcesses / project.processes.length) * 100);
        const totalActualCost = project.processes.reduce((sum, p) => sum + (p.actualCost || 0), 0);
        
        return `
            <div class="project-card" onclick="viewProject(${project.id})">
                <h3>${project.name}</h3>
                <p><strong>地址：</strong>${project.address}</p>
                <p><strong>业主：</strong>${project.owner} | ${project.phone}</p>
                <p><strong>预算：</strong>¥${project.budget.toLocaleString()}</p>
                <p><strong>实际支出：</strong>¥${totalActualCost.toLocaleString()}</p>
                <p><strong>工期：</strong>${project.startDate} 至 ${project.endDate}</p>
                <p><strong>进度：</strong>${progress}% (${completedProcesses}/${project.processes.length})</p>
                <span class="status ${project.status}">${project.status}</span>
            </div>
        `;
    }).join('');
}

// 查看项目详情
function viewProject(projectId) {
    currentProjectId = projectId;
    const project = projects.find(p => p.id === projectId);
    
    document.getElementById('detailProjectName').textContent = project.name;
    document.getElementById('projectInfo').innerHTML = `
        <p><strong>项目地址：</strong>${project.address}</p>
        <p><strong>业主信息：</strong>${project.owner} | ${project.phone}</p>
        <p><strong>项目预算：</strong>¥${project.budget.toLocaleString()}</p>
        <p><strong>计划工期：</strong>${project.startDate} 至 ${project.endDate}</p>
        <p><strong>创建人：</strong>${project.creator}</p>
    `;
    
    renderProcesses(project);
    showTab('detail');
}

// 渲染流程列表
function renderProcesses(project) {
    const container = document.getElementById('processList');
    
    container.innerHTML = project.processes.map((process, index) => {
        const statusClass = process.status;
        return `
            <div class="process-item ${statusClass}" onclick="editProcess(${index})">
                <div>
                    <div class="process-name">${index + 1}. ${process.name}</div>
                    <div class="process-info">
                        负责人：${process.responsible || '未指定'} | 
                        ${process.startDate || '未开始'} ~ ${process.endDate || '未结束'}
                    </div>
                </div>
                <div class="process-info">
                    预算：¥${process.budget.toLocaleString()}
                </div>
                <div class="process-cost">
                    实际：¥${(process.actualCost || 0).toLocaleString()}
                </div>
                <div>
                    <span class="status ${process.status}">${process.status}</span>
                </div>
            </div>
        `;
    }).join('');
}

// 编辑流程
function editProcess(processIndex) {
    if (currentUser.role !== 'admin' && currentUser.role !== 'creator') {
        alert('您没有编辑权限');
        return;
    }
    
    currentProcessIndex = processIndex;
    const project = projects.find(p => p.id === currentProjectId);
    const process = project.processes[processIndex];
    
    document.getElementById('modalProcessName').textContent = process.name;
    document.getElementById('processBudget').value = process.budget || '';
    document.getElementById('processStartDate').value = process.startDate || '';
    document.getElementById('processEndDate').value = process.endDate || '';
    document.getElementById('processStatus').value = process.status;
    document.getElementById('laborCost').value = process.laborCost || 0;
    document.getElementById('otherCost').value = process.otherCost || 0;
    
    renderResponsibleSelect();
    renderMaterials(process.materials);
    renderPhotos(process.photos);
    calculateTotalCost();
    
    document.getElementById('processModal').style.display = 'block';
}

// 渲染负责人选择
function renderResponsibleSelect() {
    const select = document.getElementById('processResponsible');
    const project = projects.find(p => p.id === currentProjectId);
    const process = project.processes[currentProcessIndex];
    
    const responsibles = ['项目经理', '水电工', '木工', '泥瓦工', '油漆工', '安装工'];
    select.innerHTML = '<option value="">请选择</option>' + 
        responsibles.map(r => `<option value="${r}" ${process.responsible === r ? 'selected' : ''}>${r}</option>`).join('');
}

// 渲染材料列表
function renderMaterials(materials) {
    const container = document.getElementById('materialList');
    container.innerHTML = materials.map((m, i) => `
        <div class="material-item">
            <input type="text" value="${m.name}" onchange="updateMaterial(${i}, 'name', this.value)" placeholder="材料名称">
            <input type="number" value="${m.quantity}" onchange="updateMaterial(${i}, 'quantity', this.value)" placeholder="数量">
            <input type="number" value="${m.cost}" onchange="updateMaterial(${i}, 'cost', this.value)" placeholder="成本（元）">
            <button onclick="removeMaterial(${i})">删除</button>
        </div>
    `).join('');
}

// 添加材料
function addMaterial() {
    const project = projects.find(p => p.id === currentProjectId);
    const process = project.processes[currentProcessIndex];
    process.materials.push({ name: '', quantity: 0, cost: 0 });
    renderMaterials(process.materials);
}

// 更新材料
function updateMaterial(index, field, value) {
    const project = projects.find(p => p.id === currentProjectId);
    const process = project.processes[currentProcessIndex];
    process.materials[index][field] = field === 'name' ? value : parseFloat(value) || 0;
    calculateTotalCost();
}

// 删除材料
function removeMaterial(index) {
    const project = projects.find(p => p.id === currentProjectId);
    const process = project.processes[currentProcessIndex];
    process.materials.splice(index, 1);
    renderMaterials(process.materials);
    calculateTotalCost();
}

// 处理照片上传
function handlePhotoUpload(e) {
    const files = Array.from(e.target.files);
    const project = projects.find(p => p.id === currentProjectId);
    const process = project.processes[currentProcessIndex];
    
    files.forEach(file => {
        const reader = new FileReader();
        reader.onload = function(event) {
            process.photos.push({
                url: event.target.result,
                date: new Date().toISOString().split('T')[0]
            });
            renderPhotos(process.photos);
        };
        reader.readAsDataURL(file);
    });
}

// 渲染照片
function renderPhotos(photos) {
    const container = document.getElementById('photoPreview');
    container.innerHTML = photos.map((photo, i) => `
        <div style="position:relative;">
            <img src="${photo.url}" alt="现场照片">
            <div style="text-align:center;font-size:12px;color:#666;margin-top:5px;">${photo.date}</div>
        </div>
    `).join('');
}

// 计算总成本
function calculateTotalCost() {
    const project = projects.find(p => p.id === currentProjectId);
    const process = project.processes[currentProcessIndex];
    
    const materialCost = process.materials.reduce((sum, m) => sum + (m.cost || 0), 0);
    const laborCost = parseFloat(document.getElementById('laborCost').value) || 0;
    const otherCost = parseFloat(document.getElementById('otherCost').value) || 0;
    const totalCost = materialCost + laborCost + otherCost;
    
    document.getElementById('totalMaterialCost').textContent = materialCost.toLocaleString();
    document.getElementById('totalActualCost').textContent = totalCost.toLocaleString();
}

// 保存流程
function saveProcess(e) {
    e.preventDefault();
    
    const project = projects.find(p => p.id === currentProjectId);
    const process = project.processes[currentProcessIndex];
    
    process.responsible = document.getElementById('processResponsible').value;
    process.budget = parseFloat(document.getElementById('processBudget').value) || 0;
    process.startDate = document.getElementById('processStartDate').value;
    process.endDate = document.getElementById('processEndDate').value;
    process.status = document.getElementById('processStatus').value;
    process.laborCost = parseFloat(document.getElementById('laborCost').value) || 0;
    process.otherCost = parseFloat(document.getElementById('otherCost').value) || 0;
    
    const materialCost = process.materials.reduce((sum, m) => sum + (m.cost || 0), 0);
    process.actualCost = materialCost + process.laborCost + process.otherCost;
    
    // 更新项目状态
    const allCompleted = project.processes.every(p => p.status === '已完成');
    const anyInProgress = project.processes.some(p => p.status === '进行中');
    project.status = allCompleted ? '已完成' : (anyInProgress ? '进行中' : '未开始');
    
    saveProjects();
    renderProcesses(project);
    closeModal();
    alert('保存成功！');
}

// 关闭弹窗
function closeModal() {
    document.getElementById('processModal').style.display = 'none';
}

// 保存到本地存储
function saveProjects() {
    localStorage.setItem('decorationProjects', JSON.stringify(projects));
}

// 从本地存储加载
function loadProjects() {
    const saved = localStorage.getItem('decorationProjects');
    if (saved) {
        projects = JSON.parse(saved);
    } else {
        // 如果没有数据，创建示例项目
        createDemoProject();
    }
}

// 创建示例项目
function createDemoProject() {
    const demoProject = {
        id: Date.now(),
        name: '示例项目 - 阳光花园3号楼',
        address: '北京市朝阳区阳光花园3号楼201室',
        owner: '张先生',
        phone: '138****8888',
        budget: 150000,
        startDate: '2026-01-15',
        endDate: '2026-04-15',
        creator: currentUser.name,
        createdAt: new Date().toISOString(),
        status: '进行中',
        processes: standardProcesses.map((name, index) => ({
            name: name,
            responsible: index < 3 ? ['项目经理', '水电工', '木工'][index] : '',
            budget: index < 3 ? [5000, 15000, 12000][index] : 0,
            startDate: index < 2 ? ['2026-01-15', '2026-01-20'][index] : '',
            endDate: index < 2 ? ['2026-01-19', '2026-02-05'][index] : '',
            status: index === 0 ? '已完成' : (index === 1 ? '进行中' : '未开始'),
            materials: index === 1 ? [
                { name: '电线', quantity: 500, cost: 3000 },
                { name: '水管', quantity: 100, cost: 2000 }
            ] : [],
            photos: [],
            laborCost: index === 1 ? 5000 : 0,
            otherCost: index === 1 ? 1000 : 0,
            actualCost: index === 1 ? 11000 : 0
        }))
    };
    projects.push(demoProject);
    saveProjects();
}

// 退出登录
function logout() {
    if (confirm('确定要退出吗？')) {
        alert('已退出登录');
    }
}

// 点击弹窗外部关闭
window.onclick = function(event) {
    const modal = document.getElementById('processModal');
    if (event.target === modal) {
        closeModal();
    }
}
