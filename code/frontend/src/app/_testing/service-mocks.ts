import { BehaviorSubject, of, Subject } from 'rxjs';
import { MessageService } from 'primeng/api';
import {
  AlertService,
  AuthenticationService,
  AutoLogoutService,
  ClientDeviceService,
  DictService,
  PayrollService,
  RelatedItemService,
  TimesheetService,
  ToolsService,
  UserService,
  UserTimeStatsService,
  WOService,
  WorkTypeService
} from '../_services/index';
import { ExportService } from '../_services/export.service';
import { ReportService } from '../_services/report.service';
import { CompletedOrderService } from '../_services/completedOrders.service';
import { ProgressService } from '../_services/progress.service';
import { VersionService } from '../_services/version.service';
import { User, CodeValue, Order, OrderHistory, RelatedItem, Timesheet } from '../_models/index';
import { TableSummary } from '../_models/tableSummary';
import { UserTableSummary } from '../_models/userTableSummary';

export function createMockOrder(overrides: Partial<Order> = {}): Order {
  return Object.assign(
    new Order('WO-1', 'OP', 'Otwarte', '1.1', 'Typ', 'STD', 0, '', null, '', 0),
    { relatedItems: [] },
    overrides
  );
}

export function createMockOrderHistory(overrides: Partial<OrderHistory> = {}): OrderHistory {
  return Object.assign(
    new OrderHistory('WO-1', 'OP', 'Otwarte', '1.1', 'Typ', 'STD', 0, '', null, '', 0),
    overrides
  );
}

export function createMockRelatedItem(overrides: Partial<RelatedItem> = {}): RelatedItem {
  return Object.assign(
    new RelatedItem(1, 'ST-001', '', '', '', '', ''),
    overrides
  );
}

export function createMockUser(overrides: Partial<User> = {}): User {
  return Object.assign(new User(), {
    id: 1,
    email: 'jan.kowalski@example.com',
    firstName: 'Jan',
    lastName: 'Kowalski',
    roleCode: ['PR', 'OP', 'MG', 'EN', 'PA', 'CL', 'AN'],
    officeCode: 'CEN',
    rankCode: 'SEN',
    isEmployed: 'Y',
    isActive: 'Y',
    salaryRate: 5000,
    leaveRate: 100,
    projectFactor: 0.5,
    ...overrides
  });
}

export function createAlertServiceSpy(): jasmine.SpyObj<AlertService> {
  const spy = jasmine.createSpyObj<AlertService>('AlertService', [
    'success',
    'error',
    'info',
    'warn',
    'getMessage'
  ]);
  spy.getMessage.and.returnValue(of(null));
  return spy;
}

export function createAuthServiceMock(user: User = createMockUser()) {
  const userSubject = new BehaviorSubject<User>(user);
  const menuSubject = new BehaviorSubject<any[]>([]);
  const hierarchySubject = new BehaviorSubject<any[]>([]);
  const spy = jasmine.createSpyObj<AuthenticationService>('AuthenticationService', [
    'login',
    'logout',
    'getHttpHeaders'
  ]);
  spy.login.and.returnValue(of(user));
  Object.defineProperty(spy, 'userAsObs', { get: () => userSubject.asObservable(), configurable: true });
  Object.defineProperty(spy, 'menuItemsAsObs', { get: () => menuSubject.asObservable(), configurable: true });
  Object.defineProperty(spy, 'hierarchyItemsAsObs', { get: () => hierarchySubject.asObservable(), configurable: true });
  Object.defineProperty(spy, 'isLogged', { get: () => !!userSubject.value, configurable: true });
  return { spy, userSubject, menuSubject, hierarchySubject };
}

export function createAutoLogoutServiceSpy(): jasmine.SpyObj<AutoLogoutService> {
  const spy = jasmine.createSpyObj<AutoLogoutService>('AutoLogoutService', [
    'initListener',
    'reset',
    'initInterval',
    'check',
    'getMinutesBeforeLogout'
  ]);
  spy.getMinutesBeforeLogout.and.returnValue(of(30));
  return spy;
}

export function createClientDeviceServiceSpy(isMobile = false): Partial<ClientDeviceService> {
  return { isMobileDevice: isMobile };
}

export function createDictServiceSpy(): jasmine.SpyObj<DictService> {
  const spy = jasmine.createSpyObj<DictService>('DictService', [
    'init',
    'getRolesObs',
    'getOfficesObs',
    'getRoleObs',
    'getOfficeObs',
    'getRoles',
    'getRole',
    'getOffices',
    'getOffice',
    'getWorkStatuses',
    'getWorkStatus',
    'getComplexities',
    'getComplexitiy',
    'getRanks',
    'getRank',
    'getAgreements',
    'getAgreement'
  ]);
  const offices = [new CodeValue('CEN', 'Centrala')];
  const roles = [new CodeValue('EN', 'Inżynier'), new CodeValue('OP', 'Operator'), new CodeValue('PR', 'Prezes')];
  const statuses = [new CodeValue('OP', 'Otwarte'), new CodeValue('AS', 'Przypisane'), new CodeValue('CO', 'Zakończone')];
  const complexities = [new CodeValue('STD', 'Standard'), new CodeValue('HRD', 'Trudne')];
  const ranks = [new CodeValue('SEN', 'Senior')];
  const agreements = [new CodeValue('UOP', 'Umowa o pracę')];

  spy.getRolesObs.and.returnValue(of(roles));
  spy.getOfficesObs.and.returnValue(of(offices));
  spy.getRoleObs.and.returnValue(of(['Inżynier']));
  spy.getOfficeObs.and.returnValue(of('Centrala'));
  spy.getRoles.and.returnValue(roles);
  spy.getRole.and.callFake((k: string) => k || '');
  spy.getOffices.and.returnValue(offices);
  spy.getOffice.and.callFake((k: string) => k || '');
  spy.getWorkStatuses.and.returnValue(statuses);
  spy.getWorkStatus.and.callFake((k: string) => k || '');
  spy.getComplexities.and.returnValue(complexities);
  spy.getComplexitiy.and.callFake((k: string) => k || '');
  spy.getRanks.and.returnValue(ranks);
  spy.getRank.and.callFake((k: string) => k || '');
  spy.getAgreements.and.returnValue(agreements);
  spy.getAgreement.and.callFake((k: string) => k || '');
  return spy;
}

export function createWorkTypeServiceSpy(): jasmine.SpyObj<WorkTypeService> {
  const spy = jasmine.createSpyObj<WorkTypeService>('WorkTypeService', [
    'init',
    'getAllWorkTypes',
    'refreshCache',
    'addWorkType',
    'updateWorkType',
    'getWorkType',
    'getWorkTypeColorByCode',
    'getWorkTypeColor',
    'getWorkTypeDescription',
    'getWorkTypes'
  ]);
  spy.getAllWorkTypes.and.returnValue(of([]));
  spy.refreshCache.and.returnValue(of([]));
  spy.addWorkType.and.returnValue(of({}));
  spy.updateWorkType.and.returnValue(of({}));
  spy.getWorkType.and.returnValue(null);
  spy.getWorkTypeColorByCode.and.returnValue('white');
  spy.getWorkTypeColor.and.returnValue('#ffffff');
  spy.getWorkTypeDescription.and.returnValue('');
  spy.getWorkTypes.and.returnValue(of([]));
  return spy;
}

export function createUserServiceSpy(): jasmine.SpyObj<UserService> {
  const spy = jasmine.createSpyObj<UserService>('UserService', [
    'getAll',
    'getAllStaff',
    'getActiveStaff',
    'getStaff',
    'getAllButPR',
    'getManagedUsers',
    'getEngineers',
    'getContractors',
    'getVentureRepresentatives',
    'getEngineersAndContractors',
    'getEngineersAndVentureRepresentatives',
    'getById',
    'getHistoryById',
    'getUtilizationReportData',
    'create',
    'update',
    'assignWorkOrder',
    'deleteRelation',
    'sendResetEmail',
    'resetPassword'
  ]);
  spy.getAll.and.returnValue(of([]));
  spy.getAllStaff.and.returnValue(of([]));
  spy.getActiveStaff.and.returnValue(of([]));
  spy.getStaff.and.returnValue(of([]));
  spy.getAllButPR.and.returnValue(of([]));
  spy.getManagedUsers.and.returnValue(of([]));
  spy.getEngineers.and.returnValue(of([]));
  spy.getContractors.and.returnValue(of([]));
  spy.getVentureRepresentatives.and.returnValue(of([]));
  spy.getEngineersAndContractors.and.returnValue(of([]));
  spy.getEngineersAndVentureRepresentatives.and.returnValue(of([]));
  spy.getById.and.returnValue(of(createMockUser()));
  spy.getHistoryById.and.returnValue(of([]));
  spy.getUtilizationReportData.and.returnValue(of([]));
  spy.create.and.returnValue(of(createMockUser()));
  spy.update.and.returnValue(of(createMockUser()));
  spy.assignWorkOrder.and.returnValue(of({}));
  spy.deleteRelation.and.returnValue(of({}));
  spy.sendResetEmail.and.returnValue(of({}));
  spy.resetPassword.and.returnValue(of({}));
  return spy;
}

export function createWOServiceSpy(): jasmine.SpyObj<WOService> {
  const spy = jasmine.createSpyObj<WOService>('WOService', [
    'getOrdersByDates',
    'getOrdersByStatus',
    'getAssignedOrders',
    'getOrderById',
    'getOrderByIds',
    'getOrderHistoryById',
    'getOrdersFromProtocol',
    'getProtocolCollection',
    'getRelatedItem',
    'addOrder',
    'updateOrder',
    'prepareProtocol',
    'fetchProtocol'
  ]);
  spy.getOrdersByDates.and.returnValue(of([]));
  spy.getOrdersByStatus.and.returnValue(of([]));
  spy.getAssignedOrders.and.returnValue(of([]));
  spy.getOrderById.and.returnValue(of(null));
  spy.getOrderByIds.and.returnValue(of([]));
  spy.getOrderHistoryById.and.returnValue(of([]));
  spy.getOrdersFromProtocol.and.returnValue(of([]));
  spy.getProtocolCollection.and.returnValue(of([]));
  spy.getRelatedItem.and.returnValue(of(null));
  spy.addOrder.and.returnValue(of(createMockOrder()));
  spy.updateOrder.and.returnValue(of(createMockOrder()));
  spy.prepareProtocol.and.returnValue(of({}));
  spy.fetchProtocol.and.returnValue(of({}));
  return spy;
}

export function createTimesheetServiceSpy(): jasmine.SpyObj<TimesheetService> {
  const spy = jasmine.createSpyObj<TimesheetService>('TimesheetService', [
    'getByDates',
    'getByIdAndDates',
    'getIsLeavByDates',
    'upsert',
    'upsertAttendanceFrom',
    'upsertAttendanceTo',
    'upsertAttendanceBreak',
    'addLeave'
  ]);
  spy.getByDates.and.returnValue(of([]));
  spy.getByIdAndDates.and.returnValue(of([]));
  spy.getIsLeavByDates.and.returnValue(of([]));
  spy.upsert.and.returnValue(of(new Timesheet(1, '2026-12-17 08:00:00', '2026-12-17 16:00:00')));
  spy.upsertAttendanceFrom.and.returnValue(of({}));
  spy.upsertAttendanceTo.and.returnValue(of({}));
  spy.upsertAttendanceBreak.and.returnValue(of({}));
  spy.addLeave.and.returnValue(of({}));
  return spy;
}

export function createPayrollServiceSpy(): jasmine.SpyObj<PayrollService> {
  const spy = jasmine.createSpyObj<PayrollService>('PayrollService', [
    'getCurrent',
    'getCurrentPersonal',
    'getHistorical',
    'getHistoricalOneMonth',
    'getHistoricalPersonal',
    'approve'
  ]);
  spy.getCurrent.and.returnValue(of([]));
  spy.getCurrentPersonal.and.returnValue(of([]));
  spy.getHistorical.and.returnValue(of([]));
  spy.getHistoricalOneMonth.and.returnValue(of([]));
  spy.getHistoricalPersonal.and.returnValue(of([]));
  spy.approve.and.returnValue(of([]));
  return spy;
}

export function createRelatedItemServiceSpy(): jasmine.SpyObj<RelatedItemService> {
  const spy = jasmine.createSpyObj<RelatedItemService>('RelatedItemService', [
    'getAllItems',
    'addItem',
    'updateItem'
  ]);
  spy.getAllItems.and.returnValue(of([]));
  spy.addItem.and.returnValue(of(createMockRelatedItem()));
  spy.updateItem.and.returnValue(of(createMockRelatedItem()));
  return spy;
}

export function createToolsServiceSpy(): jasmine.SpyObj<ToolsService> {
  const spy = jasmine.createSpyObj<ToolsService>('ToolsService', [
    'getUserById',
    'getEngineers',
    'getCurrentDateDayOperation',
    'getDateDayOperation',
    'getMonthsFromDateRange',
    'findSelectedOrderIndex',
    'parseDate',
    'formatDate',
    'parsePrice',
    'getStatusIcon',
    'isReadyForProtocol',
    'isStatusAllowed',
    'isStatusLowerThanProtocol',
    'mapToSelectItem',
    'convertMinutesToGMM',
    'convertGMMToMinutes',
    'convertHoursDecimalToMinutes',
    'countSummaryPriceForOrders',
    'createSummaryForOrdersTable',
    'createSummaryForUserTable',
    'downloadXLSFile',
    'censorUser'
  ]);
  spy.NO_WO = 'XXXXX';
  spy.NO_CAPEX = 'YYYYY';
  spy.FOUR_HOURS = 4 * 3600 * 1000;
  spy.DEFAULT_BREAK = 15;
  spy.getUserById.and.returnValue(null);
  spy.getEngineers.and.returnValue([]);
  spy.getCurrentDateDayOperation.and.callFake((days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + (days || 0));
    return d;
  });
  spy.getDateDayOperation.and.callFake((days: number, date: Date) => {
    const d = new Date(date.getTime());
    d.setDate(d.getDate() + (days || 0));
    return d;
  });
  spy.getMonthsFromDateRange.and.returnValue([new Date(2026, 0, 1)]);
  spy.findSelectedOrderIndex.and.returnValue(-1);
  spy.parseDate.and.callFake((s: string) => (s ? new Date(s.replace(/-/g, '/')) : new Date()));
  spy.formatDate.and.callFake((d: Date | string, fmt: string) => {
    if (!d) return '';
    const date = d instanceof Date ? d : new Date(d);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    if (fmt === 'yyyy-MM') return `${y}-${m}`;
    return `${y}-${m}-${day}`;
  });
  spy.parsePrice.and.callFake((p: string) => (p ? parseFloat(p) : undefined));
  spy.getStatusIcon.and.returnValue('fa fa-user');
  spy.isReadyForProtocol.and.returnValue(true);
  spy.isStatusAllowed.and.returnValue(true);
  spy.isStatusLowerThanProtocol.and.returnValue(true);
  spy.mapToSelectItem.and.returnValue(true);
  spy.convertMinutesToGMM.and.returnValue('0:00');
  spy.convertGMMToMinutes.and.returnValue('0');
  spy.convertHoursDecimalToMinutes.and.returnValue('0');
  spy.countSummaryPriceForOrders.and.returnValue(0);
  spy.createSummaryForOrdersTable.and.returnValue(new TableSummary());
  spy.createSummaryForUserTable.and.returnValue(new UserTableSummary());
  spy.censorUser.and.callFake((u: User) => u);
  return spy;
}

export function createExportServiceSpy(): jasmine.SpyObj<ExportService> {
  return jasmine.createSpyObj<ExportService>('ExportService', ['exportCsvWithPipe']);
}

export function createReportServiceSpy(): jasmine.SpyObj<ReportService> {
  const spy = jasmine.createSpyObj<ReportService>('ReportService', [
    'getRatingCollectionForDropDown',
    'getIconAndColorForUserUtilization'
  ]);
  spy.getRatingCollectionForDropDown.and.returnValue([]);
  spy.getIconAndColorForUserUtilization.and.returnValue({ icon: 'fa-check', color: 'green' });
  return spy;
}

export function createCompletedOrderServiceSpy(): jasmine.SpyObj<CompletedOrderService> {
  const spy = jasmine.createSpyObj<CompletedOrderService>('CompletedOrderService', [
    'showOrders',
    'showOrdersByIds'
  ]);
  spy.completedOrders = [];
  spy.displayCompletedOrdersDialog = false;
  return spy;
}

export function createProgressServiceMock() {
  const subject = new Subject<Map<string, number>>();
  const spy = jasmine.createSpyObj<ProgressService>('ProgressService', [
    'getSubject',
    'cleanProgress',
    'incrementProgress',
    'decrementProgress'
  ]);
  spy.getSubject.and.returnValue(subject);
  return { spy, subject };
}

export function createUserTimeStatsServiceSpy(): jasmine.SpyObj<UserTimeStatsService> {
  const spy = jasmine.createSpyObj<UserTimeStatsService>('UserTimeStatsService', [
    'getByDateAndUserIds',
    'getWeeklyByDateAndUserIds',
    'getWeeklyByWeekListAndUserIds'
  ]);
  spy.getByDateAndUserIds.and.returnValue(of([]));
  spy.getWeeklyByDateAndUserIds.and.returnValue(of([]));
  spy.getWeeklyByWeekListAndUserIds.and.returnValue(of([]));
  return spy;
}

export function createVersionServiceSpy(): Partial<VersionService> {
  return {
    version: '1.10.0',
    history: [new CodeValue('1.10.0', 'NG v11')]
  };
}

export function createMessageServiceSpy(): jasmine.SpyObj<MessageService> {
  return jasmine.createSpyObj<MessageService>('MessageService', ['add', 'addAll', 'clear']);
}
