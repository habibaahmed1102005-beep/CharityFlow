import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, HandCoins, Megaphone, Wallet, ShoppingCart,
  Truck, FileText, CreditCard, Search, Bell, Plus, ArrowUpRight,
  MoreHorizontal, CheckCircle2, Menu, X, Download, Eye, Filter,
  CalendarDays, ShieldCheck, HeartHandshake, Check, Upload,
  LogOut, LockKeyhole, UserRound, ChevronDown, Building2
} from 'lucide-react';

const DATA_KEY = 'charityflow-demo-state-v3';
const SESSION_KEY = 'charityflow-demo-session-v2';

const initialData = {
  donations: [
    { id:'DON-2026-015', donor:'Asma Ahmed', campaign:'Children Care', amount:2000, date:'16 Dec 2026', status:'Pending' },
    { id:'DON-2026-014', donor:'Anonymous Donor', campaign:'Children Care', amount:12500, date:'16 Dec 2026', status:'Verified' },
    { id:'DON-2026-013', donor:'Mona Ahmed', campaign:'Winter Supplies', amount:5000, date:'15 Dec 2026', status:'Pending' },
    { id:'DON-2026-012', donor:'Omar Hassan', campaign:'Children Care', amount:8500, date:'14 Dec 2026', status:'Verified' },
    { id:'DON-2026-011', donor:'Anonymous Donor', campaign:'Education Support', amount:3000, date:'12 Dec 2026', status:'Verified' }
  ],

  campaigns: [
    { id:'CAM-001', name:'Children Care', description:'Daily care and essential needs', approved:120000, status:'Active' },
    { id:'CAM-002', name:'Winter Supplies', description:'Warm clothes and blankets', approved:60000, status:'Active' },
    { id:'CAM-003', name:'Education Support', description:'School supplies and learning', approved:40000, status:'Completed' }
  ],

  suppliers: [
    { id:'SUP-001', name:'Fresh Food Co.', category:'Food and daily supplies', status:'Verified' },
    { id:'SUP-002', name:'Al Noor Trading', category:'Clothes and textiles', status:'Verified' },
    { id:'SUP-003', name:'Future Supplies', category:'Education materials', status:'Under review' }
  ],

  requests: [
    { id:'PR-012', item:'Food supplies', amount:8400, campaign:'Children Care', supplier:'Fresh Food Co.', status:'Awaiting review', date:'16 Dec 2026' },
    { id:'PR-011', item:'Winter clothes', amount:14200, campaign:'Winter Supplies', supplier:'Al Noor Trading', status:'Payment authorized', date:'15 Dec 2026' },
    { id:'PR-010', item:'School kits', amount:6700, campaign:'Education Support', supplier:'Future Supplies', status:'Paid', date:'14 Dec 2026' },
    { id:'PR-009', item:'Daily groceries', amount:6200, campaign:'Children Care', supplier:'Fresh Food Co.', status:'Paid', date:'12 Dec 2026' }
  ],

  documents: [
    { id:'INV-204', name:'Supplier invoice', supplier:'Al Noor Trading', request:'PR-011', date:'16 Dec 2026', status:'Approved', fileName:'invoice-204.pdf' },
    { id:'DN-088', name:'Delivery note', supplier:'Al Noor Trading', request:'PR-011', date:'15 Dec 2026', status:'Approved', fileName:'delivery-note-088.pdf' },
    { id:'QUO-031', name:'Supplier quotation', supplier:'Al Noor Trading', request:'PR-011', date:'14 Dec 2026', status:'Approved', fileName:'quotation-031.pdf' }
  ],

  payments: [
    { id:'PAY-006', supplier:'Fresh Food Co.', request:'PR-009', amount:6200, date:'12 Dec 2026', status:'Completed' },
    { id:'PAY-005', supplier:'Al Noor Trading', request:'PR-011', amount:14200, date:'16 Dec 2026', status:'Awaiting bank settlement' },
    { id:'PAY-004', supplier:'Future Supplies', request:'PR-010', amount:6700, date:'14 Dec 2026', status:'Completed' }
  ]
};

// Demo access profiles. Real authentication will be implemented in FastAPI.
const roleSettings = {
  Donor: {
    name:'Demo Donor',
    pages:['Dashboard','Campaigns','Donations'],
    description:'Browse charity campaigns and follow your contributions.'
  },

  'Institution Representative': {
    name:'Institution Staff',
    pages:['Dashboard','Campaigns','Budgets','Procurement','Suppliers','Documents'],
    description:'Manage campaigns, budgets, procurement and delivery.'
  },

  Supplier: {
    name:'Supplier Account',
    pages:['Procurement','Documents','Payments'],
    description:'Manage purchase orders, quotations and delivery documents.'
  },

  'Financial Approver': {
    name:'Financial Approver',
    pages:['Dashboard','Campaigns','Donations','Budgets','Procurement','Documents','Payments'],
    description:'Review budgets, purchase requests and financial approvals.'
  },

  'Platform Administrator': {
    name:'Platform Administrator',
    pages:['Dashboard','Campaigns','Suppliers'],
    description:'Verify suppliers and publish approved campaigns.'
  },

  'Banking Institution': {
    name:'Bank Operator',
    pages:['Donations','Payments'],
    description:'Reconcile bank confirmations and supplier settlements.'
  }
};

const navigation = [
  { group:'OVERVIEW', items:[['Dashboard',LayoutDashboard]] },
  { group:'MANAGEMENT', items:[
    ['Donations',HandCoins],
    ['Campaigns',Megaphone],
    ['Budgets',Wallet]
  ]},
  { group:'OPERATIONS', items:[
    ['Procurement',ShoppingCart],
    ['Suppliers',Truck],
    ['Documents',FileText],
    ['Payments',CreditCard]
  ]}
];

const money = value => new Intl.NumberFormat('en-EG', {
  style:'currency',
  currency:'EGP',
  maximumFractionDigits:0
}).format(Number(value || 0));

function loadData() {
  try {
    const saved = localStorage.getItem(DATA_KEY);
    return saved ? { ...initialData, ...JSON.parse(saved) } : initialData;
  } catch {
    return initialData;
  }
}

function loadSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY));
    return saved && roleSettings[saved.role] ? saved : null;
  } catch {
    return null;
  }
}

function nextId(prefix, rows) {
  const highest = rows.reduce((max,row) => {
    const number = Number(String(row.id).split('-').pop()) || 0;
    return Math.max(max,number);
  },0);

  return `${prefix}-${String(highest + 1).padStart(3,'0')}`;
}

function App() {
  const [data,setData] = useState(loadData);
  const [session,setSession] = useState(loadSession);

  const [active,setActive] = useState(
    loadSession()?.role
      ? roleSettings[loadSession().role].pages[0]
      : 'Dashboard'
  );

  const [search,setSearch] = useState('');
  const [showAdd,setShowAdd] = useState(false);
  const [modalType,setModalType] = useState('');
  const [selectedCampaign,setSelectedCampaign] = useState('');
  const [detail,setDetail] = useState(null);
  const [toast,setToast] = useState('');
  const [mobileOpen,setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(DATA_KEY,JSON.stringify(data));
    } catch(error) {
      console.error('Saving data failed:',error);
    }
  },[data]);

  useEffect(() => {
    if(session) {
      localStorage.setItem(SESSION_KEY,JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  },[session]);

  const notify = message => {
    setToast(message);
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(''),3000);
  };

  const role = session?.role || '';
  const allowedPages = roleSettings[role]?.pages || [];

  const updateList = (key,updater) => {
    setData(old => ({
      ...old,
      [key]:updater(old[key])
    }));
  };

  // Four-state budget calculation.
  // Pending campaign budgets are not counted as approved.
  const budgets = useMemo(() => {
    return data.campaigns.map(campaign => {
      const approved =
        campaign.status === 'Pending budget approval'
          ? 0
          : Number(campaign.approved || 0);

      const requests = data.requests.filter(
        request => request.campaign === campaign.name
      );

      
        const paid = requests
  .filter(request =>
    data.payments.some(payment =>
      payment.request === request.id &&
      payment.status === 'Completed'
    )
  )
  .reduce((sum,item) => sum + Number(item.amount),0);

const committed = requests
  .filter(request =>
    ['Committed','Delivery accepted','Delivery rejected','Payment authorized']
      .includes(request.status) &&
    !data.payments.some(payment =>
      payment.request === request.id &&
      payment.status === 'Completed'
    )
  )
  .reduce((sum,item) => sum + Number(item.amount),0);

      return {
        ...campaign,
        approved,
        paid,
        committed,
        available:approved-paid-committed
      };
    });
  },[data.campaigns,data.requests,data.payments]);

  const totals = useMemo(() => budgets.reduce((result,item) => ({
    approved:result.approved + item.approved,
    paid:result.paid + item.paid,
    committed:result.committed + item.committed,
    available:result.available + item.available
  }),{
    approved:0,
    paid:0,
    committed:0,
    available:0
  }),[budgets]);

  const donationTotal = data.donations.reduce(
    (sum,item) => sum + Number(item.amount),0
  );

  const goTo = page => {
    if(!allowedPages.includes(page)) {
      notify('You do not have permission to open this page.');
      return;
    }

    setActive(page);
    setSearch('');
    setDetail(null);
    setMobileOpen(false);
  };

  const logout = () => {
    setSession(null);
    setActive('Dashboard');
    setSearch('');
    setDetail(null);
    notify('You have signed out.');
  };

  const getRows = () => {
    let rows = [];

    switch(active) {
      case 'Donations':
        rows = data.donations;
        if(role === 'Donor') {
          rows = rows.filter(item => item.donor === session.name);
        }
        break;

      case 'Campaigns':
        rows = data.campaigns;
        if(role === 'Donor') {
          rows = rows.filter(item => item.status === 'Active');
        }
        break;

      case 'Budgets':
        rows = budgets;
        break;

      case 'Procurement':
        rows = data.requests;
        if(role === 'Supplier') {
          rows = rows.filter(item => item.supplier === session.supplierName);
        }
        break;

      case 'Suppliers':
        rows = data.suppliers;
        break;

      case 'Documents':
        rows = data.documents;
        if(role === 'Supplier') {
          rows = rows.filter(item => item.supplier === session.supplierName);
        }
        if(role === 'Institution Representative') {
          rows = rows.filter(item => {
            const request = data.requests.find(r => r.id === item.request);
            return !!request;
          });
        }
        break;

      case 'Payments':
        rows = data.payments;
        if(role === 'Supplier') {
          rows = rows.filter(item => item.supplier === session.supplierName);
        }
        break;

      default:
        rows = [];
    }

    return rows.filter(item =>
      Object.values(item).join(' ').toLowerCase().includes(search.toLowerCase())
    );
  };

  const filteredRows = getRows();

  const addPermissions = {
    Donations:role === 'Donor',
    Campaigns:role === 'Institution Representative',
    Procurement:role === 'Institution Representative',
    Suppliers:role === 'Platform Administrator',
    Documents:['Supplier','Institution Representative'].includes(role)
  };

  const openAdd = (type,campaignName='') => {
   if(typeof type === 'string') {
      setModalType(type);
      setSelectedCampaign(campaignName);
      setShowAdd(true);
      return;
    }

    const types = {
      Donations:'Donation',
      Campaigns:'Campaign',
      Procurement:'Procurement',
      Suppliers:'Supplier',
      Documents:'Document'
    };

    if(!addPermissions[active]) {
      notify('Your role cannot add records here.');
      return;
    }

    setModalType(types[active]);
    setSelectedCampaign('');
    setShowAdd(true);
  };

  const addRecord = form => {
    if(modalType === 'Donation') {
      updateList('donations',rows => [{
        id:`DON-2026-${String(
          Math.max(0,...rows.map(r => Number(r.id.split('-').pop()) || 0))+1
        ).padStart(3,'0')}`,
        donor:session.name,
        campaign:form.campaign,
        amount:Number(form.amount),
        date:'16 Dec 2026',
        status:'Pending'
      },...rows]);

      setActive('Donations');
      notify('Donation submitted. Waiting for bank confirmation.');
    }

    if(modalType === 'Campaign') {
      updateList('campaigns',rows => [...rows,{
        id:nextId('CAM',rows),
        name:form.name.trim(),
        description:form.description,
        approved:Number(form.amount),
        status:'Pending budget approval'
      }]);

      setActive('Campaigns');
      notify('Campaign submitted for Financial Approver approval.');
    }

    if(modalType === 'Procurement') {
      updateList('requests',rows => [{
        id:nextId('PR',rows),
        item:form.item.trim(),
        amount:Number(form.amount),
        campaign:form.campaign,
        supplier:form.supplier,
        status:'Awaiting review',
        date:'16 Dec 2026'
      },...rows]);

      setActive('Procurement');
      notify('Purchase request submitted successfully.');
    }

    if(modalType === 'Supplier') {
      updateList('suppliers',rows => [...rows,{
        id:nextId('SUP',rows),
        name:form.name.trim(),
        category:form.category,
        status:'Under review'
      }]);

      setActive('Suppliers');
      notify('Supplier registered. Awaiting verification.');
    }

    if(modalType === 'Document') {
      updateList('documents',rows => [{
        id:nextId('DOC',rows),
        name:form.name.trim(),
        supplier:role === 'Supplier' ? session.supplierName : form.supplier,
        request:form.request,
        date:'16 Dec 2026',
        status:'Needs review',
        fileName:form.fileName || 'No file selected'
      },...rows]);

      setActive('Documents');
      notify('Document submitted for review.');
    }

    setShowAdd(false);
  };

  // Bank confirms an incoming donation.
  const confirmDonation = donation => {
    if(role !== 'Banking Institution') return;

    updateList('donations',rows => rows.map(item =>
      item.id === donation.id
        ? {...item,status:'Verified'}
        : item
    ));

    notify(`${donation.id}: bank receipt confirmed in the demo.`);
  };

  // Financial Approver reviews supporting evidence.
  const approveDocument = document => {
    if(role !== 'Financial Approver') return;

    updateList('documents',rows => rows.map(item =>
      item.id === document.id
        ? {...item,status:'Approved'}
        : item
    ));

    notify(`${document.id} approved.`);
  };

  const rejectDocument = document => {
    if(role !== 'Financial Approver') return;

    updateList('documents',rows => rows.map(item =>
      item.id === document.id
        ? {...item,status:'Rejected - correction required'}
        : item
    ));

    notify('Document returned for correction and resubmission.');
  };

  // Campaign budget review and publication are separate approvals.
  const approveCampaign = campaign => {
    if(role !== 'Financial Approver') return;

    updateList('campaigns',rows => rows.map(item =>
      item.id === campaign.id
        ? {...item,status:'Approved - pending publication'}
        : item
    ));

    notify('Campaign budget approved.');
  };

  const publishCampaign = campaign => {
    if(role !== 'Platform Administrator') return;

    updateList('campaigns',rows => rows.map(item =>
      item.id === campaign.id
        ? {...item,status:'Active'}
        : item
    ));

    notify('Campaign published.');
  };

  const verifySupplier = supplier => {
    if(role !== 'Platform Administrator') return;

    updateList('suppliers',rows => rows.map(item =>
      item.id === supplier.id
        ? {...item,status:'Verified'}
        : item
    ));

    notify('Supplier verified.');
  };

  // Procurement workflow:
  // Awaiting review -> Committed -> Delivery accepted
  // -> Payment authorized -> Bank settlement -> Paid.
  const progressRequest = request => {
    if(request.status === 'Awaiting review') {
      if(role !== 'Financial Approver') return;

      const quotationApproved = data.documents.some(document =>
        document.request === request.id &&
        document.name.toLowerCase().includes('quotation') &&
        document.status === 'Approved'
      );

      if(!quotationApproved) {
        notify('An approved supplier quotation is required before purchase approval.');
        return;
      }

      const budget = budgets.find(item => item.name === request.campaign);

      if(!budget || request.amount > budget.available) {
        notify(`Insufficient available budget. Available: ${money(budget?.available || 0)}.`);
        return;
      }

      updateList('requests',rows => rows.map(item =>
        item.id === request.id
          ? {...item,status:'Committed'}
          : item
      ));

      notify(`${request.id} approved. Funds are now committed, not paid.`);
      return;
    }

    if(request.status === 'Committed') {
      if(role !== 'Institution Representative') return;

      updateList('requests',rows => rows.map(item =>
        item.id === request.id
          ? {...item,status:'Delivery accepted'}
          : item
      ));

      notify('Institutional delivery acceptance recorded in this demo.');
      return;
    }

    if(request.status === 'Delivery rejected') {
      if(role !== 'Institution Representative') return;

      updateList('requests',rows => rows.map(item =>
        item.id === request.id
          ? {...item,status:'Committed'}
          : item
      ));

      notify('Replacement delivery recorded. The institution can inspect it again.');
      return;
    }

    if(request.status === 'Delivery accepted') {
      if(role !== 'Financial Approver') return;

      const linked = data.documents.filter(
        document => document.request === request.id
      );

      const invoiceApproved = linked.some(document =>
        document.name.toLowerCase().includes('invoice') &&
        document.status === 'Approved'
      );

      const deliveryApproved = linked.some(document =>
        document.name.toLowerCase().includes('delivery') &&
        document.status === 'Approved'
      );

      if(!invoiceApproved || !deliveryApproved) {
        notify('An approved invoice and delivery note are required before payment authorization.');
        return;
      }

      updateList('requests',rows => rows.map(item =>
        item.id === request.id
          ? {...item,status:'Payment authorized'}
          : item
      ));

      updateList('payments',rows => {
        const exists = rows.some(item => item.request === request.id);

        if(exists) {
          return rows.map(item =>
            item.request === request.id
              ? {...item,status:'Awaiting bank settlement'}
              : item
          );
        }

        return [{
          id:nextId('PAY',rows),
          supplier:request.supplier,
          request:request.id,
          amount:request.amount,
          date:'16 Dec 2026',
          status:'Awaiting bank settlement'
        },...rows];
      });

      notify('Payment authorized. Waiting for bank settlement confirmation.');
    }
  };

  const rejectDelivery = request => {
    if(role !== 'Institution Representative') return;

    updateList('requests',rows => rows.map(item =>
      item.id === request.id
        ? {...item,status:'Delivery rejected'}
        : item
    ));

    notify('Delivery rejected. Replacement or correction is required.');
  };

  // The banking institution confirms the outgoing bank transfer.
  const confirmPayment = payment => {
    if(role !== 'Banking Institution') return;

    if(payment.status !== 'Awaiting bank settlement') return;

    updateList('payments',rows => rows.map(item =>
      item.id === payment.id
        ? {...item,status:'Completed',date:'16 Dec 2026'}
        : item
    ));

    updateList('requests',rows => rows.map(item =>
      item.id === payment.request
        ? {...item,status:'Paid'}
        : item
    ));

    notify(`${payment.id}: bank settlement confirmed. Budget balances updated.`);
  };

  const exportCsv = () => {
    if(!filteredRows.length) {
      notify('No records to export.');
      return;
    }

    const columns = Object.keys(filteredRows[0]);

    const csv = [
      columns.join(','),
      ...filteredRows.map(row =>
        columns.map(key =>
          `"${String(row[key] ?? '').replaceAll('"','""')}"`
        ).join(',')
      )
    ].join('\n');

    const url = URL.createObjectURL(
      new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'})
    );

    const link = document.createElement('a');
    link.href = url;
    link.download = `${active.toLowerCase()}-export.csv`;
    link.click();

    URL.revokeObjectURL(url);
    notify('CSV export created successfully.');
  };

  if(!session) {
    return (
      <LoginScreen
        suppliers={data.suppliers}
        onLogin={user => {
          setSession(user);
          setActive(roleSettings[user.role].pages[0]);
          setSearch('');
          notify('Welcome to CharityFlow.');
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon"><HeartHandshake size={22}/></div>
          <div>
            <b>CharityFlow</b>
            <small>FUNDING & PROCUREMENT</small>
          </div>
          <button className="mobile-close" onClick={() => setMobileOpen(false)}>
            <X size={18}/>
          </button>
        </div>

        <div className="org-switch">
          <div className="org-avatar">CC</div>
          <div>
            <b>Care Center</b>
            <small>Institution workspace</small>
          </div>
          <ChevronDown size={16}/>
        </div>

        {navigation.map(group => {
          const visibleItems = group.items.filter(([name]) =>
            allowedPages.includes(name)
          );

          if(!visibleItems.length) return null;

          return (
            <div className="nav-group" key={group.group}>
              <div className="nav-label">{group.group}</div>

              {visibleItems.map(([name,Icon]) => (
                <button
                  key={name}
                  className={`nav-item ${active === name ? 'selected' : ''}`}
                  onClick={() => goTo(name)}
                >
                  <Icon size={18}/>
                  <span>{name}</span>
                  {name === 'Documents' &&
                    data.documents.some(d => d.status === 'Needs review') &&
                    <span className="nav-count">
                      {data.documents.filter(d => d.status === 'Needs review').length}
                    </span>
                  }
                </button>
              ))}
            </div>
          );
        })}

        <div className="sidebar-bottom">
          <div className="secure">
            <ShieldCheck size={17}/>
            <div>
              <b>Demo role active</b>
              <small>{role}</small>
            </div>
          </div>

          <div className="profile">
            <div className="profile-avatar">
              {session.name.slice(0,2).toUpperCase()}
            </div>
            <div>
              <b>{session.name}</b>
              <small>{role}</small>
            </div>
            <button
              className="icon-button"
              onClick={logout}
              title="Sign out"
            >
              <LogOut size={17}/>
            </button>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <div className="scrim" onClick={() => setMobileOpen(false)}/>
      )}

      <main className="main">
        <header className="topbar">
          <button
            className="menu-button"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={21}/>
          </button>

          <div className="breadcrumbs">
            Workspace <span>/</span> <b>{active}</b>
          </div>

          <div className="top-actions">
            <div className="searchbox">
              <Search size={17}/>
              <input
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder={`Search ${active.toLowerCase()}...`}
              />
            </div>

            <button
              className="icon-button"
              onClick={() => notify('You are all caught up.')}
            >
              <Bell size={19}/>
            </button>

            <div className="role-pill">
              <UserRound size={14}/>
              {role}
            </div>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">CHARITY FUNDING & PROCUREMENT</div>
              <h1>{active}</h1>
              <p>{roleSettings[role].description}</p>
            </div>

            <div className="heading-actions">
              <button
                className="btn btn-light"
                onClick={() => notify('Demo period: December 2026.')}
              >
                <CalendarDays size={16}/> Dec 2026
              </button>

              {addPermissions[active] && (
                <button className="btn btn-primary" onClick={openAdd}>
                  <Plus size={17}/>
                  Add {
                    active === 'Donations' ? 'donation' :
                    active === 'Campaigns' ? 'campaign' :
                    active === 'Procurement' ? 'request' :
                    active === 'Suppliers' ? 'supplier' : 'document'
                  }
                </button>
              )}
            </div>
          </div>

          {active === 'Dashboard' ? (
            role === 'Donor' ? (
              <DonorDashboard
                campaigns={data.campaigns.filter(c => c.status === 'Active')}
                donations={data.donations.filter(d => d.donor === session.name)}
                onDonate={campaign => openAdd('Donation',campaign.name)}
                onPage={goTo}
              />
            ) : (
              <Dashboard
                donations={data.donations}
                budgets={budgets}
                totals={totals}
                donationTotal={donationTotal}
                requests={data.requests}
                documents={data.documents}
                payments={data.payments}
                onPage={goTo}
                onDetail={setDetail}
              />
            )
          ) : (
            <section className="panel table-panel full-table">
              <div className="panel-head">
                <div>
                  <h3>{active} overview</h3>
                  <p>Role-based workspace · demo data</p>
                </div>
                <div className="table-tools">
                  <button
                    className="btn btn-light"
                    onClick={() => notify('Use the search field above to filter records.')}
                  >
                    <Filter size={15}/> Filter
                  </button>
                  <button className="btn btn-light" onClick={exportCsv}>
                    <Download size={15}/> Export
                  </button>
                </div>
              </div>

              <DataTable
                active={active}
                rows={filteredRows}
                role={role}
                onDetail={setDetail}
                onDonationVerify={confirmDonation}
                onRequestAction={progressRequest}
                onRejectDelivery={rejectDelivery}
                onPaymentConfirm={confirmPayment}
                onDocumentApprove={approveDocument}
                onDocumentReject={rejectDocument}
                onCampaignApprove={approveCampaign}
                onCampaignPublish={publishCampaign}
                onSupplierVerify={verifySupplier}
                onDonateCampaign={campaign => openAdd('Donation',campaign.name)}
                documents={data.documents}
              />
            </section>
          )}

          <footer>
            © 2026 CharityFlow · Academic prototype
            <span>Role-based demo <ShieldCheck size={13}/></span>
          </footer>
        </div>
      </main>

      {showAdd && (
        <AddModal
          type={modalType}
          role={role}
          session={session}
          initialCampaign={selectedCampaign}
          campaigns={data.campaigns}
          suppliers={data.suppliers}
          requests={data.requests}
          onClose={() => setShowAdd(false)}
          onSave={addRecord}
        />
      )}

      {detail && (
        <DetailModal item={detail} onClose={() => setDetail(null)}/>
      )}

      {toast && (
        <div className="toast">
          <CheckCircle2 size={18}/>
          {toast}
        </div>
      )}
    </div>
  );
}

// Login screen
function LoginScreen({suppliers,onLogin}) {
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [name,setName] = useState('');
  const [role,setRole] = useState('Donor');
  const [supplier,setSupplier] = useState(
    suppliers.find(s => s.status === 'Verified')?.name || ''
  );
  const [error,setError] = useState('');

  const submit = event => {
    event.preventDefault();

    if(!email.trim() || password.length < 4) {
      setError('Enter an email and a password of at least 4 characters.');
      return;
    }

    if(role === 'Donor' && !name.trim()) {
      setError('Enter your display name.');
      return;
    }

    const verifiedSupplier = suppliers.find(
      s => s.name === supplier && s.status === 'Verified'
    );

    if(role === 'Supplier' && !verifiedSupplier) {
      setError('Select a verified supplier account.');
      return;
    }

    const user = {
      email:email.trim(),
      role,
      name:role === 'Donor'
        ? name.trim()
        : role === 'Supplier'
          ? supplier
          : roleSettings[role].name,
      supplierName:role === 'Supplier' ? supplier : ''
    };

    onLogin(user);
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-logo">
          <HeartHandshake size={28}/>
        </div>

        <h1>CharityFlow</h1>
        <div className="login-subtitle">
          FUNDING & PROCUREMENT MANAGEMENT
        </div>

        <h2>Welcome back</h2>
        <p className="login-description">
          Sign in to access your charity management workspace.
        </p>

        <form onSubmit={submit}>
          <label>Email address</label>
          <div className="login-input">
            <UserRound size={17}/>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <label>Password</label>
          <div className="login-input">
            <LockKeyhole size={17}/>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              minLength={4}
              required
            />
          </div>

          <label>Login as</label>
          <div className="login-input">
            <ShieldCheck size={17}/>
            <select value={role} onChange={e => {
              setRole(e.target.value);
              setError('');
            }}>
              {Object.keys(roleSettings).map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          {role === 'Donor' && <>
            <label>Your display name</label>
            <div className="login-input">
              <UserRound size={17}/>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter your name"
              />
            </div>
          </>}

          {role === 'Supplier' && <>
            <label>Supplier account</label>
            <div className="login-input">
              <Building2 size={17}/>
              <select
                value={supplier}
                onChange={e => setSupplier(e.target.value)}
              >
                {suppliers.filter(s => s.status === 'Verified').map(s => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
          </>}

          {error && <p className="login-error">{error}</p>}

          <button className="login-submit" type="submit">
            Sign in <ArrowUpRight size={17}/>
          </button>
        </form>

        <div className="login-demo">
          <ShieldCheck size={17}/>
          <span>
            Academic prototype. Use demo credentials to preview each role.
          </span>
        </div>

        <div className="login-footer">
          © 2026 CharityFlow · Academic prototype
        </div>
      </div>
    </div>
  );
}

// Donor-specific home page
function DonorDashboard({campaigns,donations,onDonate,onPage}) {
  const total = donations.reduce((sum,item) => sum+item.amount,0);

  return (
    <>
      <div className="stats-grid">
        <Stat
          title="My donations"
          value={money(total)}
          change={`${donations.length} records`}
          note="Your recorded contributions"
          icon={HandCoins}
          tone="blue"
        />
        <Stat
          title="Available campaigns"
          value={campaigns.length}
          change="Active campaigns"
          note="Open for donations"
          icon={Megaphone}
          tone="purple"
        />
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h3>Available campaigns</h3>
            <p>Select a campaign to make a contribution.</p>
          </div>
          <button className="text-button" onClick={() => onPage('Campaigns')}>
            View all
          </button>
        </div>

        {campaigns.map(campaign => (
          <div className="approval" key={campaign.id}>
            <div>
              <b>{campaign.name}</b>
              <span>{campaign.description}</span>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => onDonate(campaign)}
            >
              Donate
            </button>
          </div>
        ))}
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h3>My donation history</h3>
            <p>Your recorded contributions.</p>
          </div>
          <button className="text-button" onClick={() => onPage('Donations')}>
            View history
          </button>
        </div>
        <DonationTable rows={donations}/>
      </section>
    </>
  );
}

function Dashboard({
  donations,budgets,totals,donationTotal,requests,documents,payments,
  onPage,onDetail
}) {
  const pendingRequests = requests.filter(
    r => ['Awaiting review','Delivery rejected'].includes(r.status)
  ).length;

  const pendingDocuments = documents.filter(
    d => d.status === 'Needs review' ||
         d.status === 'Rejected - correction required'
  ).length;

  const pendingPayments = payments.filter(
    p => p.status !== 'Completed'
  ).length;

  return (
    <>
      <div className="stats-grid">
        <Stat title="Total donations" value={money(donationTotal)}
          change={`${donations.length} records`} note="Including pending donations"
          icon={HandCoins} tone="blue"/>

        <Stat title="Approved budget" value={money(totals.approved)}
          change="Approved allocations" note="Total campaign budgets"
          icon={Wallet} tone="purple"/>

        <Stat title="Committed amount" value={money(totals.committed)}
          change="Reserved funds" note="Not yet paid"
          icon={ShoppingCart} tone="orange"/>

        <Stat title="Available funds" value={money(totals.available)}
          change="Current balance" note="Ready for allocation"
          icon={ShieldCheck} tone="green"/>
      </div>

      <div className="dashboard-grid">
        <section className="panel balance-panel">
          <div className="panel-head">
            <div>
              <h3>Budget overview</h3>
              <p>Four-state institutional budget accounting</p>
            </div>
            <button className="text-button" onClick={() => onPage('Budgets')}>
              View budgets
            </button>
          </div>

          <div className="balance-total">
            <span>Total approved budget</span>
            <b>{money(totals.approved)}</b>
          </div>

          <div className="progress-track">
            <span style={{width:`${totals.approved ? totals.paid/totals.approved*100 : 0}%`}}/>
            <span style={{width:`${totals.approved ? totals.committed/totals.approved*100 : 0}%`}}/>
            <span style={{width:`${totals.approved ? totals.available/totals.approved*100 : 0}%`}}/>
          </div>

          <div className="legend">
            <Legend color="blue" label="Paid" value={money(totals.paid)}/>
            <Legend color="orange" label="Committed" value={money(totals.committed)}/>
            <Legend color="gray" label="Available" value={money(totals.available)}/>
          </div>

          <div className="budget-note">
            <ShieldCheck size={17}/>
            <span>
              Purchase commitments are not treated as paid until the
              bank confirms the supplier transfer.
            </span>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Pending approvals</h3>
              <p>Items that need attention</p>
            </div>
          </div>

          <Approval title="Purchase requests"
            desc="Awaiting review or replacement"
            status={`${pendingRequests} pending`}
            onClick={() => onPage('Procurement')}/>

          <Approval title="Documents"
            desc="Evidence requiring review"
            status={`${pendingDocuments} pending`}
            onClick={() => onPage('Documents')}/>

          <Approval title="Payments"
            desc="Awaiting bank settlement"
            status={`${pendingPayments} pending`}
            onClick={() => onPage('Payments')}/>
        </section>
      </div>

      <section className="panel table-panel">
        <div className="panel-head">
          <div>
            <h3>Recent donations</h3>
            <p>Incoming contributions and bank confirmation</p>
          </div>
          <button className="text-button" onClick={() => onPage('Donations')}>
            See all donations <ArrowUpRight size={15}/>
          </button>
        </div>
        <DonationTable rows={donations.slice(0,4)} onDetail={onDetail}/>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h3>Campaign budgets</h3>
            <p>Financial balances by campaign</p>
          </div>
        </div>

        {budgets.map(campaign => (
          <div className="approval" key={campaign.id}>
            <div>
              <b>{campaign.name}</b>
              <span>
                Paid {money(campaign.paid)} ·
                Committed {money(campaign.committed)}
              </span>
            </div>
            <span className="status verified">
              Available {money(campaign.available)}
            </span>
          </div>
        ))}
      </section>
    </>
  );
}

function Stat({title,value,change,note,icon:Icon,tone}) {
  return (
    <section className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <span className={`stat-icon ${tone}`}><Icon size={19}/></span>
      </div>
      <strong>{value}</strong>
      <div className="stat-foot">
        <b className={tone}>{change}</b>
        <span>{note}</span>
      </div>
    </section>
  );
}

function Legend({color,label,value}) {
  return (
    <div className="legend-item">
      <span className={`legend-dot ${color}`}/>
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

function Approval({title,desc,status,onClick}) {
  return (
    <button className="approval" onClick={onClick}>
      <div>
        <b>{title}</b>
        <span>{desc}</span>
      </div>
      <span className="status pending">{status}</span>
    </button>
  );
}

function DonationTable({rows=[],onDetail=()=>{}}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>DONATION ID</th><th>DONOR</th><th>CAMPAIGN</th>
            <th>AMOUNT</th><th>DATE</th><th>STATUS</th><th/>
          </tr>
        </thead>
        <tbody>
          {rows.length ? rows.map(item => (
            <tr key={item.id}>
              <td className="id-cell">{item.id}</td>
              <td><b>{item.donor}</b></td>
              <td>{item.campaign}</td>
              <td className="amount-cell">{money(item.amount)}</td>
              <td>{item.date}</td>
              <td><Status value={item.status}/></td>
              <td>
                <button className="dots" onClick={() => onDetail(item)}>
                  <Eye size={16}/>
                </button>
              </td>
            </tr>
          )) : (
            <tr><td colSpan="7" className="empty">No donations found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function DataTable({
  active,rows,role,onDetail,onDonationVerify,onRequestAction,
  onRejectDelivery,onPaymentConfirm,onDocumentApprove,onDocumentReject,
  onCampaignApprove,onCampaignPublish,onSupplierVerify,onDonateCampaign,
  documents
}) {
  if(!rows.length) {
    return <div className="empty-state">No matching records found.</div>;
  }

  const action = row => {
    if(active === 'Donations' && row.status === 'Pending' &&
       role === 'Banking Institution') {
      return (
        <button className="btn btn-light" onClick={() => onDonationVerify(row)}>
          <Check size={14}/> Confirm bank receipt
        </button>
      );
    }

    if(active === 'Campaigns') {
      if(role === 'Donor' && row.status === 'Active') {
        return <span className="status verified">Available</span>;
      }

      if(row.status === 'Pending budget approval' &&
         role === 'Financial Approver') {
        return (
          <button className="btn btn-light" onClick={() => onCampaignApprove(row)}>
            Approve budget
          </button>
        );
      }

      if(row.status === 'Approved - pending publication' &&
         role === 'Platform Administrator') {
        return (
          <button className="btn btn-light" onClick={() => onCampaignPublish(row)}>
            Publish campaign
          </button>
        );
      }
    }

    if(active === 'Suppliers' && row.status === 'Under review' &&
       role === 'Platform Administrator') {
      return (
        <button className="btn btn-light" onClick={() => onSupplierVerify(row)}>
          Verify supplier
        </button>
      );
    }

    if(active === 'Campaigns' && role === 'Donor' && row.status === 'Active') {
      return (
        <button className="btn btn-primary" onClick={() => onDonateCampaign(row)}>
          Donate
        </button>
      );
    }

    if(active === 'Procurement') {
  if(row.status === 'Awaiting review' && role === 'Financial Approver') {
    const hasQuotation = documents.some(d =>
      d.request === row.id &&
      d.name.toLowerCase().includes('quotation') &&
      d.status === 'Approved'
    );

    return (
      <button
        className="btn btn-light"
        title={!hasQuotation ? 'Approved quotation required first' : ''}
        onClick={() => {
          if(hasQuotation) {
            onRequestAction(row);
          } else {
            onDetail({
              kind:'Procurement',
              ...row,
              nextStep:'Quotation pending',
              note:'An approved supplier quotation is required before this purchase request can be approved. Sign in as Supplier or Institution Representative, then open Documents to submit the quotation for this request.'
            });
          }
        }}
      >
        {hasQuotation ? 'Approve request' : 'Quotation pending'}
      </button>
    );
  }

      if(row.status === 'Committed' && role === 'Institution Representative') {
        return (
          <div className="row-actions">
            <button className="btn btn-light" onClick={() => onRequestAction(row)}>
              Accept delivery
            </button>
            <button className="btn btn-light" onClick={() => onRejectDelivery(row)}>
              Reject
            </button>
          </div>
        );
      }

      if(row.status === 'Delivery rejected' && role === 'Institution Representative') {
        return (
          <button className="btn btn-light" onClick={() => onRequestAction(row)}>
            Replacement received
          </button>
        );
      }

      if(row.status === 'Delivery accepted' && role === 'Financial Approver') {
        const related = documents.filter(d => d.request === row.id);

        const invoiceOK = related.some(d =>
          d.name.toLowerCase().includes('invoice') && d.status === 'Approved'
        );

        const deliveryOK = related.some(d =>
          d.name.toLowerCase().includes('delivery') && d.status === 'Approved'
        );

        return (
          <button
            className="btn btn-light"
            disabled={!invoiceOK || !deliveryOK}
            title={!invoiceOK || !deliveryOK
              ? 'Approved invoice and delivery note required'
              : ''}
            onClick={() => onRequestAction(row)}
          >
            Authorize payment
          </button>
        );
      }
    }

    if(active === 'Documents' && row.status === 'Needs review' &&
       role === 'Financial Approver') {
      return (
        <div className="row-actions">
          <button className="btn btn-light" onClick={() => onDocumentApprove(row)}>
            Approve
          </button>
          <button className="btn btn-light" onClick={() => onDocumentReject(row)}>
            Reject
          </button>
        </div>
      );
    }

    if(active === 'Payments' &&
       row.status === 'Awaiting bank settlement' &&
       role === 'Banking Institution') {
      return (
        <button className="btn btn-light" onClick={() => onPaymentConfirm(row)}>
          Confirm bank transfer
        </button>
      );
    }

    return (
      <button className="dots" onClick={() => onDetail({kind:active,...row})}>
        <Eye size={16}/>
      </button>
    );
  };

  let headers=[];
  let cells=()=>[];

  if(active === 'Donations') {
    headers=['DONATION ID','DONOR','CAMPAIGN','AMOUNT','DATE','STATUS','ACTION'];
    cells=r=>[r.id,r.donor,r.campaign,money(r.amount),r.date,<Status value={r.status}/>,action(r)];
  } else if(active === 'Campaigns') {
    headers=['CAMPAIGN','DESCRIPTION','BUDGET','STATUS','ACTION'];
    cells=r=>[r.name,r.description,money(r.approved),<Status value={r.status}/>,action(r)];
  } else if(active === 'Budgets') {
    headers=['CAMPAIGN','APPROVED TOTAL','COMMITTED','PAID','AVAILABLE','DETAILS'];
    cells=r=>[r.name,money(r.approved),money(r.committed),money(r.paid),money(r.available),action(r)];
  } else if(active === 'Procurement') {
    headers=['REQUEST','ITEM','SUPPLIER','CAMPAIGN','AMOUNT','STATUS','NEXT STEP'];
    cells=r=>[r.id,r.item,r.supplier,r.campaign,money(r.amount),<Status value={r.status}/>,action(r)];
  } else if(active === 'Suppliers') {
    headers=['SUPPLIER ID','SUPPLIER','CATEGORY','STATUS','ACTION'];
    cells=r=>[r.id,r.name,r.category,<Status value={r.status}/>,action(r)];
  } else if(active === 'Documents') {
    headers=['DOCUMENT ID','DOCUMENT','REQUEST','SUPPLIER','DATE','STATUS','ACTION'];
    cells=r=>[r.id,<><b>{r.name}</b><small className="cell-sub">{r.fileName}</small></>,r.request,r.supplier,r.date,<Status value={r.status}/>,action(r)];
  } else if(active === 'Payments') {
    headers=['PAYMENT ID','SUPPLIER','REQUEST','AMOUNT','DATE','STATUS','ACTION'];
    cells=r=>[r.id,r.supplier,r.request,money(r.amount),r.date,<Status value={r.status}/>,action(r)];
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{headers.map(header=><th key={header}>{header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map(row=>(
            <tr key={row.id}>
              {cells(row).map((cell,index)=><td key={index}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Status({value}) {
  const status=String(value).toLowerCase();
  let type='pending';

  if([
    'verified','approved','active','completed','paid',
    'delivery accepted','approved - pending publication'
  ].includes(status)) type='verified';

  if([
    'needs review','rejected','delivery rejected',
    'rejected - correction required','pending budget approval'
  ].includes(status)) type='needs';

  return <span className={`status ${type}`}>{value}</span>;
}

function AddModal({
  type,role,session,initialCampaign,campaigns,suppliers,requests,onClose,onSave
}) {
  const relevantRequests = role === 'Supplier'
    ? requests.filter(r => r.supplier === session.supplierName)
    : requests;

  const [form,setForm] = useState({
    donor:session.name,
    name:'',
    description:'',
    item:'',
    category:'',
    campaign:initialCampaign || campaigns.find(c => c.status === 'Active')?.name || '',
    supplier:role === 'Supplier'
      ? session.supplierName
      : suppliers.find(s => s.status === 'Verified')?.name || '',
    request:relevantRequests[0]?.id || '',
    amount:'',
    fileName:''
  });

  const set=(key,value)=>setForm(old=>({...old,[key]:value}));

  const submit=event=>{
    event.preventDefault();

    if(['Donation','Campaign','Procurement'].includes(type) &&
       Number(form.amount)<=0) return;

    if(type==='Campaign' && !form.name.trim()) return;
    if(type==='Procurement' && !form.item.trim()) return;
    if(type==='Supplier' && !form.name.trim()) return;
    if(type==='Document' && !form.name.trim()) return;

    onSave(form);
  };

  const textField=(label,key,placeholder='',kind='text')=>(
    <label>
      {label}
      <input
        type={kind}
        min={kind==='number'?'1':undefined}
        required
        value={form[key]}
        placeholder={placeholder}
        onChange={e=>set(key,e.target.value)}
      />
    </label>
  );

  const selectField=(label,key,options)=>(
    <label>
      {label}
      <select
        value={form[key]}
        required
        onChange={e=>set(key,e.target.value)}
      >
        {options.map(option=>(
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal" onSubmit={submit} onClick={e=>e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h2>Add {type.toLowerCase()}</h2>
            <p>Enter the required information.</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose}>
            <X size={19}/>
          </button>
        </div>

        {type==='Donation' && <>
          <p className="form-info">Donor: {session.name}</p>
          {selectField('Campaign','campaign',campaigns.filter(c=>c.status==='Active').map(c=>c.name))}
          {textField('Donation amount (EGP)','amount','e.g. 2500','number')}
          <div className="modal-note">
            New donations remain Pending until bank confirmation.
          </div>
        </>}

        {type==='Campaign' && <>
          {textField('Campaign name','name','Campaign name')}
          {textField('Description','description','Campaign purpose')}
          {textField('Proposed budget (EGP)','amount','e.g. 50000','number')}
          <div className="modal-note">
            The Financial Approver must approve the proposed budget before publication.
          </div>
        </>}

        {type==='Procurement' && <>
          {textField('Item description','item','e.g. Food supplies')}
          {selectField('Campaign','campaign',campaigns.filter(c=>c.status==='Active').map(c=>c.name))}
          {selectField('Verified supplier','supplier',suppliers.filter(s=>s.status==='Verified').map(s=>s.name))}
          {textField('Amount (EGP)','amount','e.g. 4000','number')}
        </>}

        {type==='Supplier' && <>
          {textField('Supplier name','name','Company name')}
          {textField('Category','category','e.g. Food and daily supplies')}
        </>}

        {type==='Document' && <>
          {textField('Document type / name','name','Supplier quotation / invoice / delivery note')}
          {selectField('Related purchase request','request',relevantRequests.map(r=>r.id))}
          {role!=='Supplier' && selectField(
            'Supplier',
            'supplier',
            suppliers.map(s=>s.name)
          )}
          <label>
            Upload document
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={e=>set('fileName',e.target.files?.[0]?.name || '')}
            />
          </label>
          <div className="modal-note">
            The current frontend saves the filename only. Actual private file storage will be implemented in the backend.
          </div>
        </>}

        <div className="modal-actions">
          <button type="button" className="btn btn-light" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            <Plus size={16}/> Save
          </button>
        </div>
      </form>
    </div>
  );
}

function DetailModal({item,onClose}) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h2>{item.name || item.item || item.id || 'Record details'}</h2>
            <p>Record details</p>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={19}/>
          </button>
        </div>

        <div className="generic-list">
          {Object.entries(item)
            .filter(([key])=>key!=='kind')
            .map(([key,value])=>(
              <div className="generic-row" key={key}>
                <div className="generic-info">
                  <b>{key}</b>
                  <span>{String(value)}</span>
                </div>
              </div>
            ))}
        </div>

        <div className="modal-actions">
          <button className="btn btn-primary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default App;