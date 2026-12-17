import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({ selector: 'alert', template: '' })
export class AlertStubComponent {}

@Component({ selector: 'app-app-version', template: '' })
export class AppVersionStubComponent {}

@Component({ selector: 'app-progress', template: '' })
export class ProgressStubComponent {}

@Component({ selector: 'user-attendance-register', template: '' })
export class UserAttendanceRegisterStubComponent {
  @Input() user: any;
}

@Component({ selector: 'app-status-details', template: '' })
export class StatusDetailsStubComponent {}

@Component({ selector: 'app-wo-details', template: '' })
export class WoDetailsStubComponent {
  @Input() selectedOrder: any;
}

@Component({ selector: 'app-group-status-change', template: '' })
export class GroupStatusChangeStubComponent {
  @Input() parent: any;
  @Input() operator: any;
  @Input() operatorMode: boolean;
  @Input() listToDisplay: any[];
  @Output() closeModalEvent = new EventEmitter<any>();
}

@Component({ selector: 'app-group-assignment-wo', template: '' })
export class GroupAssignmentWoStubComponent {
  @Input() parent: any;
  @Input() operator: any;
  @Input() operatorMode: boolean;
  @Input() listToDisplay: any[];
  @Output() closeModalEvent = new EventEmitter<any>();
}

@Component({ selector: 'app-user-history', template: '' })
export class UserHistoryStubComponent {
  @Input() selectedUser: any;
  @Input() staff: any[];
}

@Component({ selector: 'app-wo-list', template: '' })
export class WoListStubComponent {
  @Input() exportFileName: string;
  @Input() listToDisplay: any[];
}

@Component({ selector: 'app-wo-stopped-list', template: '' })
export class WoStoppedListStubComponent {
  @Input() orderStatus: string;
  @Input() allowRecover: boolean;
}

@Component({ selector: 'app-wo-generic-list', template: '' })
export class WoGenericListStubComponent {
  @Input() exportFileName: string;
  @Input() list: any[];
  @Input() columns: any[];
  @Input() columnsToPipe: any;
  @Input() summaryForTable: any;
}

@Component({ selector: 'user-leave', template: '' })
export class UserLeaveStubComponent {
  @Input() users: any[];
  @Output() refreshtTimesheetTable = new EventEmitter<any>();
}

@Component({ selector: 'app-users-leave-cancellation', template: '' })
export class UsersLeaveCancellationStubComponent {}

@Component({ selector: 'app-users-payroll-report', template: '' })
export class UsersPayrollReportStubComponent {}
