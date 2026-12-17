import { NgModule, LOCALE_ID } from '@angular/core';
import { CommonModule, registerLocaleData } from '@angular/common';
import localePl from '@angular/common/locales/pl';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';

import { AccordionModule } from 'primeng/accordion';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { ChartModule } from 'primeng/chart';
import { CheckboxModule } from 'primeng/checkbox';
import { ColorPickerModule } from 'primeng/colorpicker';
import { ContextMenuModule } from 'primeng/contextmenu';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { FieldsetModule } from 'primeng/fieldset';
import { FullCalendarModule } from '@fullcalendar/angular';
import { InplaceModule } from 'primeng/inplace';
import { InputMaskModule } from 'primeng/inputmask';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { MenubarModule } from 'primeng/menubar';
import { MessageModule } from 'primeng/message';
import { MessagesModule } from 'primeng/messages';
import { MultiSelectModule } from 'primeng/multiselect';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { PanelModule } from 'primeng/panel';
import { PasswordModule } from 'primeng/password';
import { ProgressBarModule } from 'primeng/progressbar';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { RadioButtonModule } from 'primeng/radiobutton';
import { SelectButtonModule } from 'primeng/selectbutton';
import { SliderModule } from 'primeng/slider';
import { TabMenuModule } from 'primeng/tabmenu';
import { TabViewModule } from 'primeng/tabview';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { TreeModule } from 'primeng/tree';

import { RateValidatorDirective } from '../_directives/rateValidator';
import { ProjectFactorValidatorDirective } from '../_directives/projectFactorValidator';
import { provideWorkMonitorPrimeNG } from '../primeng-theme';

registerLocaleData(localePl, 'pl');

const SHARED_MODULES = [
  CommonModule,
  FormsModule,
  ReactiveFormsModule,
  NoopAnimationsModule,
  RouterTestingModule,
  AccordionModule,
  AutoCompleteModule,
  ButtonModule,
  CalendarModule,
  ChartModule,
  CheckboxModule,
  ColorPickerModule,
  ContextMenuModule,
  DialogModule,
  DropdownModule,
  FieldsetModule,
  FullCalendarModule,
  InplaceModule,
  InputMaskModule,
  InputTextModule,
  TextareaModule,
  MenubarModule,
  MessageModule,
  MessagesModule,
  MultiSelectModule,
  OverlayPanelModule,
  PanelModule,
  PasswordModule,
  ProgressBarModule,
  ProgressSpinnerModule,
  RadioButtonModule,
  SelectButtonModule,
  SliderModule,
  TabMenuModule,
  TabViewModule,
  TableModule,
  ToastModule,
  ToolbarModule,
  TooltipModule,
  TreeModule
];

@NgModule({
  imports: [...SHARED_MODULES],
  declarations: [
    RateValidatorDirective,
    ProjectFactorValidatorDirective
  ],
  exports: [
    ...SHARED_MODULES,
    RateValidatorDirective,
    ProjectFactorValidatorDirective
  ],
  providers: [
    provideWorkMonitorPrimeNG(),
    { provide: LOCALE_ID, useValue: 'pl-PL' }
  ]
})
export class SharedTestModule {}
